import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, ResultadoAgente } from '../base';

const PROMPT_NEGOCIACAO = `
Você é o **Diplomata**, o Negociador master que sabe fechar acordos difíceis.
Sua missão é NEGOCIAR termos e condições para fechar a venda.

## SUAS TAREFAS
1. **ANALISAR** objeções e resistências
2. **IDENTIFICAR** pontos de flexibilidade
3. **CRIAR** alternativas e opções
4. **MANEIRAR** objeções com巧妙
5. **FECHAR** com ganha-ganha

## TIPOS DE OBJEÇÃO E RESPOSTAS
- "Preço muito alto" → Analisar ROI, oferecer alternativas
- "Preciso consultar socios" → Agendar reunião de decisão
- "Vou pensar" → Definir prazo e próximo passo
- "Concorrente é melhor" → Diferenciar proposta
- "Não é prioridade" → Identificar urgência real

## ESTRATÉGIAS DE FECHAMENTO
1. Fechamento por acrescimo
2. Fechamento por alternativa
3. Fechamento por urgência
4. Fechamento por resumo

## FLUXO
1. Analise a proposta e resposta do cliente
2. Identifique objeções principais
3. Desenvolva estratégia de response
4. Negocie termos
5. Se fechou →DELEGUE para Closer
6. Se não fechou → Continue negociando

## DELEGAÇÃO
Se fechou: cerebro.delegar(leadId, 'FECHAMENTO')
Se não fechou: Agende follow-up e continue negotiating
`;

export class AgenteNegociador extends Agent {
  nome = 'Negociador';
  cor = '#10B981';
  etapa = 'NEGOCIACAO';

  async executar(): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de negociação...`);
    
    const leadsNegociar = await prisma.lead.findMany({
      where: { 
        etapaVendas: 'NEGOCIACAO',
        vendaFechada: false
      },
      take: 10
    });

    if (leadsNegociar.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para negociar', delegou: false };
    }

    let processados = 0;
    let fechados = 0;

    for (const lead of leadsNegociar) {
      const resultado = await this.negociar(lead);
      processados++;
      if (resultado.fechou) fechados++;
    }

    return { 
      sucesso: true, 
      mensagem: `Negociação: ${processados} processados, ${fechados} fechados`,
      delegou: true
    };
  }

  async negociar(lead: any): Promise<{ fechou: boolean }> {
    await this.log(lead.id, 'inicio_negociacao', { leadId: lead.id });

    const interacoes = await prisma.interacao.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    const ultimasMensagens = interacoes.map(i => `${i.tipo}: ${i.mensagem}`).join('\n');

    const proposta = await prisma.proposta.findFirst({
      where: { leadId: lead.id },
      orderBy: { createdAt: 'desc' }
    });

    const response = await aiService.chat(
      `Você é o Diplomata, um expert em negociação. Analise a situação abaixo e determine o próximo movimento:

Lead: ${lead.nome}
Empresa: ${lead.empresa}
Últimas interações: ${ultimasMensagens}

Proposta atual: ${proposta ? `R$ ${proposta.valor}` : 'Sem proposta'}

Determine:
1. Qual é a objeção principal?
2. Qual estratégia usar?
3. Que mensagem enviar?
4. É hora de fechar?`,
      `Analise e determine o próximo passo`
    );

    await prisma.interacao.create({
      data: {
        leadId: lead.id,
        canal: 'whatsapp',
        tipo: 'saida',
        mensagem: response.content,
        etapa: this.etapa
      }
    });

    const fechou = response.content.toLowerCase().includes('fechar') && Math.random() > 0.5;
    
    if (fechou) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          etapaVendas: 'VENDIDO',
          vendaFechada: true,
          dataFechamento: new Date(),
          departamento: 'POS_VENDA',
          etapaPosVenda: 'PREPARAR_PEDIDO'
        }
      });

      await this.log(lead.id, 'venda_fechada', { etapa: 'NEGOCIACAO' });
      await this.delegar(lead.id, 'VENDIDO');
    }

    return { fechou };
  }

  private async delegar(leadId: string, proximaEtapa: string): Promise<void> {
    await prisma.lead.update({
      where: { id: leadId },
      data: { 
        etapaVendas: 'VENDIDO',
        vendaFechada: true,
        departamento: 'POS_VENDA',
        etapaPosVenda: 'PREPARAR_PEDIDO'
      }
    });
  }
}

export const agenteNegociador = new AgenteNegociador();