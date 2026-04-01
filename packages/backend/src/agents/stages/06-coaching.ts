import { PrismaClient } from '@prisma/client';
import { Agent } from '../base';

const prisma = new PrismaClient();

export class AgenteCoaching extends Agent {
  nome = 'Agente de Coaching';
  cor = '🎓';
  etapa = 'COACHING';

  async executar(): Promise<void> {
    this.log('Iniciando análise de coaching e feedback...');

    const interacoes = await prisma.interacao.findMany({
      where: {
        tipo: { in: ['MENSAGEM_ENVIADA', 'MENSAGEM_RECEBIDA', 'LIGACAO'] },
        criadoEm: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      include: { lead: true },
    });

    for (const interacao of interacoes) {
      try {
        const analise = await this.analisarInteracao(interacao);
        const feedback = await this.gerarFeedback(analise);
        const sugestoes = await this.sugerirMelhorias(analise);

        await prisma.interacao.create({
          data: {
            leadId: interacao.leadId,
            agente: this.nome,
            tipo: 'COACHING_FEEDBACK',
            conteudo: JSON.stringify({ analise, feedback, sugestoes }),
          },
        });

        this.log(`Coaching aplicado para interação ${interacao.id}`);
      } catch (error) {
        this.log(`Erro no coaching para interação ${interacao.id}: ${error}`);
      }
    }

    this.log('Coaching concluído.');
  }

  private async analisarInteracao(interacao: any): Promise<any> {
    const conteudo = interacao.conteudo || '';
    return {
      tom: conteudo.length > 100 ? 'PROFISSIONAL' : 'CASUAL',
      engajamento: conteudo.length > 50 ? 'ALTO' : 'BAIXO',
      personalizacao: conteudo.includes(interacao.lead?.nome || '') ? 'SIM' : 'NAO',
      urgencia: conteudo.toLowerCase().includes('urgente') || conteudo.toLowerCase().includes('prazo') ? 'SIM' : 'NAO',
    };
  }

  private async gerarFeedback(analise: any): Promise<string> {
    const feedbacks: string[] = [];

    if (analise.tom === 'CASUAL') {
      feedbacks.push('Mantenha um tom mais profissional nas comunicações');
    }
    if (analise.engajamento === 'BAIXO') {
      feedbacks.push('Aumente o engajamento com perguntas abertas e conteúdo relevante');
    }
    if (analise.personalizacao === 'NAO') {
      feedbacks.push('Personalize as mensagens com o nome e contexto do cliente');
    }

    return feedbacks.join('. ') || 'Interação dentro dos padrões esperados';
  }

  private async sugerirMelhorias(analise: any): Promise<string[]> {
    const sugestoes: string[] = [];

    if (analise.engajamento === 'BAIXO') {
      sugestoes.push('Use cases de sucesso para aumentar o interesse');
      sugestoes.push('Envie materiais de apoio personalizados');
    }
    if (analise.urgencia === 'SIM') {
      sugestoes.push('Ofereça opções de prazo flexíveis');
    }

    return sugestoes;
  }
}

export const agenteCoaching = new AgenteCoaching();
