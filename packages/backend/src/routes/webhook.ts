import { Router } from 'express';
import prisma from '../lib/prisma';
import { aiService } from '../lib/ai';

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
    timestamp: new Date().toISOString()
  });
});