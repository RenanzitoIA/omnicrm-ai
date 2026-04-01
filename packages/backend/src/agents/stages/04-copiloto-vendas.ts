import { PrismaClient } from '@prisma/client';
import { Agent } from '../base';

const prisma = new PrismaClient();

export class AgenteCopilotoVendas extends Agent {
  nome = 'Agente Copiloto de Vendas';
  cor = '🧭';
  etapa = 'COPILOTO_VENDAS';

  async executar(): Promise<void> {
    this.log('Iniciando copiloto de vendas...');

    const leads = await prisma.lead.findMany({
      where: {
        etapa: { in: ['ABORDAGEM', 'NEGOCIACAO', 'PROPOSTA'] },
      },
      include: {
        interacoes: {
          orderBy: { criadoEm: 'desc' },
          take: 10,
        },
      },
    });

    for (const lead of leads) {
      try {
        this.log(`Analisando contexto para lead ${lead.id}...`);

        const resumo = await this.gerarResumoHistorico(lead);
        const abordagem = await this.sugerirAbordagem(lead);
        const campos = await this.preencherCamposCRM(lead);

        await prisma.interacao.create({
          data: {
            leadId: lead.id,
            agente: this.nome,
            tipo: 'COPILOTO_VENDAS',
            conteudo: JSON.stringify({ resumo, abordagem, campos }),
          },
        });

        if (campos) {
          await prisma.lead.update({
            where: { id: lead.id },
            data: campos,
          });
        }

        this.log(`Copiloto atualizado para lead ${lead.id}`);
      } catch (error) {
        this.log(`Erro no copiloto para lead ${lead.id}: ${error}`);
      }
    }

    this.log('Copiloto de vendas concluído.');
  }

  private async gerarResumoHistorico(lead: any): Promise<string> {
    const interacoes = lead.interacoes || [];
    const ultimasInteracoes = interacoes.slice(0, 5).map((i: any) => i.conteudo).join(' | ');
    return `Histórico: ${ultimasInteracoes || 'Sem interações anteriores'}`;
  }

  private async sugerirAbordagem(lead: any): Promise<string> {
    if (lead.temperatura === 'QUENTE') {
      return 'Lead quente - focar em fechamento imediato com proposta personalizada';
    }
    if (lead.temperatura === 'MORNO') {
      return 'Lead morno - nurture com cases de sucesso e demonstração de valor';
    }
    return 'Lead frio - enviar conteúdo educativo e manter relacionamento';
  }

  private async preencherCamposCRM(lead: any): Promise<any> {
    const campos: any = {};
    if (!lead.ultimaInteracao && lead.interacoes?.length > 0) {
      campos.ultimaInteracao = lead.interacoes[0].criadoEm;
    }
    return campos;
  }
}

export const agenteCopilotoVendas = new AgenteCopilotoVendas();
