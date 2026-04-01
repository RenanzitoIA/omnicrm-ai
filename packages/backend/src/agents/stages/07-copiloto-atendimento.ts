import { PrismaClient } from '@prisma/client';
import { Agent } from '../base';

const prisma = new PrismaClient();

export class AgenteCopilotoAtendimento extends Agent {
  nome = 'Agente Copiloto de Atendimento';
  cor = '🤝';
  etapa = 'COPILOTO_ATENDIMENTO';

  async executar(): Promise<void> {
    this.log('Iniciando copiloto de atendimento...');

    const leadsVendidos = await prisma.lead.findMany({
      where: {
        etapa: 'VENDIDO',
        handoffRealizado: false,
      },
      include: {
        interacoes: {
          orderBy: { criadoEm: 'desc' },
          take: 20,
        },
      },
    });

    for (const lead of leadsVendidos) {
      try {
        this.log(`Preparando handoff para lead ${lead.id}...`);

        const resumoContexto = await this.gerarResumoContexto(lead);
        const cadencia = await this.sugerirCadencia(lead);

        await prisma.lead.update({
          where: { id: lead.id },
          data: {
            handoffRealizado: true,
            observacoesHandoff: JSON.stringify({ resumoContexto, cadencia }),
          },
        });

        await prisma.tarefa.create({
          data: {
            leadId: lead.id,
            titulo: `Onboarding de ${lead.nome || lead.empresa}`,
            descricao: `Handoff automático - contexto: ${resumoContexto}`,
            tipo: 'ONBOARDING',
            prioridade: 'ALTA',
            status: 'PENDENTE',
            dataVencimento: new Date(Date.now() + 48 * 60 * 60 * 1000),
          },
        });

        this.log(`Handoff realizado para lead ${lead.id}`);
      } catch (error) {
        this.log(`Erro no handoff para lead ${lead.id}: ${error}`);
      }
    }

    this.log('Copiloto de atendimento concluído.');
  }

  private async gerarResumoContexto(lead: any): Promise<string> {
    const interacoes = lead.interacoes || [];
    const resumo = interacoes
      .filter((i: any) => i.conteudo)
      .slice(0, 5)
      .map((i: any) => i.conteudo)
      .join(' | ');

    return resumo || 'Sem interações anteriores registradas';
  }

  private async sugerirCadencia(lead: any): Promise<string> {
    if (lead.temperatura === 'QUENTE') {
      return 'Contato diário nos primeiros 7 dias, depois a cada 2 dias';
    }
    if (lead.temperatura === 'MORNO') {
      return 'Contato a cada 3 dias com conteúdo de valor';
    }
    return 'Contato semanal com materiais educativos';
  }
}

export const agenteCopilotoAtendimento = new AgenteCopilotoAtendimento();
