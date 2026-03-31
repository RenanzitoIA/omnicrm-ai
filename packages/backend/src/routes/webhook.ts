import { Router } from 'express';
import prisma from '../lib/prisma';
import { aiService } from '../lib/ai';
import { extrairLocalizacao } from '../lib/geolocation';

export const webhookRouter = Router();

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || 'omnicrm_secret_token';

webhookRouter.get('/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verificado com sucesso');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Verificação falhou');
  }
});

webhookRouter.post('/meta', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const message = changes?.value?.messages?.[0];

    if (message) {
      const from = message.from;
      const text = message.text?.body || '';
      const tipo = message.type;

      let conversation = await prisma.conversation.findFirst({
        where: { canalId: from, canal: 'whatsapp' }
      });

      if (!conversation) {
        const lead = await prisma.lead.findFirst({
          where: { telefone: { contains: from.slice(-9) } }
        });

        conversation = await prisma.conversation.create({
          data: {
            leadId: lead?.id,
            canal: 'whatsapp',
            canalId: from,
            status: 'ativa'
          }
        });
      }

      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          tipo: tipo || 'texto',
          conteudo: text,
          direcao: 'inbound',
          canal: 'whatsapp'
        }
      });

      const response = await aiService.chat(
        'Você é um assistente de vendas do OmniCRM. Responda de forma útil e profissional, direcionando para qualificação.',
        text
      );

      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          tipo: 'texto',
          conteudo: response.content,
          direcao: 'outbound',
          agente: 'prospector',
          canal: 'whatsapp'
        }
      });

      if (conversation.leadId) {
        await prisma.interacao.create({
          data: {
            leadId: conversation.leadId,
            canal: 'whatsapp',
            tipo: 'entrada',
            mensagem: text,
            agente: 'sistema'
          }
        });

        await prisma.interacao.create({
          data: {
            leadId: conversation.leadId,
            canal: 'whatsapp',
            tipo: 'saida',
            mensagem: response.content,
            agente: 'prospector'
          }
        });
      }

      console.log(`[WhatsApp] Mensagem de ${from}: ${text.substring(0, 50)}...`);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('[Webhook Meta Error]:', error);
    res.status(500).send('Erro processando webhook');
  }
});

webhookRouter.post('/instagram', async (req, res) => {
  try {
    const { entry } = req.body;
    const messaging = entry?.[0]?.messaging?.[0];

    if (messaging) {
      const from = messaging.sender.id;
      const text = messaging.message?.text || '';
      const tipo = messaging.message?.type;

      console.log(`[Instagram] Mensagem de ${from}: ${text.substring(0, 50)}...`);

      const response = await aiService.chat(
        'Você é um assistente de vendas do OmniCRM. Responda de forma útil e profissional.',
        text
      );

      res.json({ recipient: { id: from }, message: { text: response.content } });
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('[Webhook Instagram Error]:', error);
    res.status(500).send('Erro processando webhook');
  }
});

webhookRouter.post('/email', async (req, res) => {
  try {
    const { from, subject, body, leadId } = req.body;

    console.log(`[Email] Recebido de ${from}: ${subject}`);

    if (leadId) {
      await prisma.interacao.create({
        data: {
          leadId,
          canal: 'email',
          tipo: 'entrada',
          mensagem: `Subject: ${subject}\n\n${body}`,
          agente: 'sistema'
        }
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('[Webhook Email Error]:', error);
    res.status(500).send('Erro processando email');
  }
});

webhookRouter.get('/status', (req, res) => {
  res.json({ 
    meta: 'configured',
    instagram: 'configured', 
    email: 'configured',
    evolution: 'configured',
    timestamp: new Date().toISOString()
  });
});

webhookRouter.post('/evolution/:instanceName', async (req, res) => {
  const { instanceName } = req.params;
  const payload = req.body;

  try {
    console.log(`[Webhook Evolution] Recebido de ${instanceName}`);

    if (payload.type === 'status' || payload.type === 'connectionUpdate') {
      console.log(`[Webhook] Status da instância: ${payload.status}`);
      return res.status(200).send('OK');
    }

    if (payload.type === 'messages' && payload.data?.messages) {
      for (const msg of payload.data.messages) {
        if (msg.fromMe || msg.isDeleted) continue;

        const numero = msg.key?.remoteJid?.replace('@s.whatsapp.net', '');
        const mensagem = msg.message?.conversation || msg.message?.extendedTextMessage?.text;

        if (!numero || !mensagem) continue;

        console.log(`[Webhook] Mensagem de ${numero}: ${mensagem}`);

        let lead = await prisma.lead.findFirst({
          where: { telefone: { contains: numero.slice(-10) } }
        });

        if (!lead) {
          const localizacao = extrairLocalizacao(numero);
          
          lead = await prisma.lead.create({
            data: {
              telefone: numero,
              whatsapp: numero,
              fonte: 'WHATSAPP',
              temperatura: 'FRIO',
              score: 0,
              status: 'NOVO',
              estado: localizacao?.estado,
              cidade: localizacao?.estado?.split(' - ')?.[0]
            }
          });
        }

        await prisma.interacao.create({
          data: {
            leadId: lead.id,
            canal: 'WHATSAPP',
            tipo: 'entrada',
            mensagem: mensagem,
            etapa: lead.etapaVendas
          }
        });

        const respostaIA = await gerarRespostaAutomacao(lead, mensagem);
        
        if (respostaIA && instanceName) {
          try {
            const { evolutionService } = await import('../lib/evolution');
            await evolutionService.enviarMensagem(instanceName, numero, respostaIA);

            await prisma.interacao.create({
              data: {
                leadId: lead.id,
                canal: 'WHATSAPP',
                tipo: 'saida',
                mensagem: respostaIA,
                etapa: lead.etapaVendas
              }
            });
          } catch (e) {
            console.error('[Webhook] Erro ao enviar resposta:', e);
          }
        }
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('[Webhook Evolution Error]:', error);
    res.status(500).send('Erro processando webhook');
  }
});

async function gerarRespostaAutomacao(lead: any, mensagem: string): Promise<string | null> {
  const msgLower = mensagem.toLowerCase();
  
  if (msgLower.includes('olá') || msgLower.includes('oi') || msgLower.includes('ola')) {
    return `Olá! 👋\n\nBem-vindo ao OmniCRM AI! Sou o assistente virtual.\n\nComo posso ajudar você hoje?\n\n1️⃣ - Quero conhecer os produtos\n2️⃣ - Fazer um orçamento\n3️⃣ - Falar com um vendedor\n4️⃣ - Ver minhas propostas`;
  }

  if (msgLower.includes('produto') || msgLower.includes('1')) {
    return `Ótimo! Temos os melhores produtos para você.\n\nNossas soluções incluem:\n• Sistemas de Gestão\n• Automação Comercial\n• CRM Personalizado\n• Integração com WhatsApp\n\nQual área você gostaria de saber mais?`;
  }

  if (msgLower.includes('orçamento') || msgLower.includes('2')) {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { pediuOrcamento: true }
    });

    return `Para fazer um orçamento personalizado, preciso de algumas informações:\n\n1. Qual produto de interesse?\n2. Qual seu orçamento?\n3. Quantos usuários vão usar?\n\nPode responder aqui mesmo!`;
  }

  if (msgLower.includes('vendedor') || msgLower.includes('3')) {
    return `Entendi! Vou conectar você com um de nossos vendedores.\n\nEm poucos minutos você receberá uma ligação ou mensagem.\n\nEnquanto isso, pode me contar mais sobre o que você procura?`;
  }

  if (msgLower.includes('proposta') || msgLower.includes('4')) {
    const propostas = await prisma.proposta.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: 'desc' },
      take: 3
    });

    if (propostas.length > 0) {
      let resposta = `Você tem ${propostas.length} proposta(s) pendente(s):\n\n`;
      for (const p of propostas) {
        resposta += `• ${p.titulo} - R$ ${p.valor}\n`;
      }
      resposta += `\nPosso enviar os detalhes de alguma?`;
      return resposta;
    }

    return `Você ainda não tem propostas enviadas.\n\nPosso criar uma proposta para você? Me informe:\n- Produto de interesse\n- Quantidade`;
  }

  if (lead.scoreBANT && lead.scoreBANT >= 100) {
    return `Percebi que você é um lead muito quente! 🔥\n\nVou priorizar seu atendimento. Um vendedor vai entrar em contato em breve!\n\nPosso te ajudar com algo mais enquanto aguarda?`;
  }

  return `Obrigado pela mensagem! Recebi e vou direcionar para o time apropriado.\n\nEm breve você receberá uma resposta. 😊`;
}