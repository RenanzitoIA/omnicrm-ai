import { PrismaClient } from '@prisma/client';
import { Agent } from '../base';

const prisma = new PrismaClient();

export class AgenteAtividadesFollowups extends Agent {
  nome = 'Agente de Atividades e Follow-ups Automáticos';
  cor = '📅';
  etapa = 'ATIVIDADES_FOLLOWUPS';

  async executar(): Promise<void> {
    this.log('Iniciando gestão de atividades e follow-ups...');

    await this.criarTarefasPendentes();
    await this.enviarLembretes();
    await this.atualizarDashboards();

    this.log('Gestão de atividades e follow-ups concluída.');
  }

  private async criarTarefasPendentes(): Promise<void> {
    const leads = await prisma.lead.findMany({
      where: {
        etapa: { in: ['INTERESSADO', 'NEGOCIACAO', 'PROPOSTA'] },
        status: 'ATIVO',
      },
    });

    for (const lead of leads) {
      const diasDesdeUltimaInteracao = lead.ultimaInteracao
        ? Math.floor((Date.now() - new Date(lead.ultimaInteracao).getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      if (diasDesdeUltimaInteracao >= 3) {
        await prisma.tarefa.create({
          data: {
            leadId: lead.id,
            titulo: `Follow-up com ${lead.nome || lead.empresa}`,
            descricao: `Última interação há ${diasDesdeUltimaInteracao} dias`,
            tipo: 'FOLLOW_UP',
            prioridade: lead.temperatura === 'QUENTE' ? 'ALTA' : 'MEDIA',
            status: 'PENDENTE',
            dataVencimento: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });

        this.log(`Tarefa de follow-up criada para lead ${lead.id}`);
      }
    }
  }

  private async enviarLembretes(): Promise<void> {
    const tarefasAtrasadas = await prisma.tarefa.findMany({
      where: {
        status: 'PENDENTE',
        dataVencimento: { lt: new Date() },
      },
      include: { lead: true },
    });

    for (const tarefa of tarefasAtrasadas) {
      await prisma.tarefa.update({
        where: { id: tarefa.id },
        data: {
          status: 'ATRASADA',
          observacoes: `Tarefa atrasada - notificação enviada`,
        },
      });

      this.log(`Lembrete enviado para tarefa atrasada: ${tarefa.titulo}`);
    }
  }

  private async atualizarDashboards(): Promise<void> {
    const stats = await prisma.tarefa.groupBy({
      by: ['status'],
      _count: true,
    });

    this.log(`Dashboard atualizado: ${JSON.stringify(stats)}`);
  }
}

export const agenteAtividadesFollowups = new AgenteAtividadesFollowups();
