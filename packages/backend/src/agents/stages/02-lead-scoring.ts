import { PrismaClient } from '@prisma/client';
import { Agent, CerebroOrchestrator } from '../base';

const prisma = new PrismaClient();

export class AgenteLeadScoring extends Agent {
  nome = 'Agente de Lead Scoring';
  cor = '🎯';
  etapa = 'LEAD_SCORING';

  async executar(): Promise<void> {
    this.log('Iniciando análise e pontuação de leads...');

    const leads = await prisma.lead.findMany({
      where: {
        etapa: 'QUALIFICACAO',
        scoreBANT: null,
      },
    });

    for (const lead of leads) {
      try {
        this.log(`Analisando lead ${lead.id} para scoring...`);

        const score = await this.calcularScoreICP(lead);
        const leadAtualizado = await prisma.lead.update({
          where: { id: lead.id },
          data: {
            scoreBANT: score.total,
            temperatura: this.classificarTemperatura(score.total),
            prioridade: this.definirPrioridade(score.total),
          },
        });

        await prisma.interacao.create({
          data: {
            leadId: lead.id,
            agente: this.nome,
            tipo: 'SCORING',
            conteudo: `Score ICP: ${score.total}/100 - Detalhes: ${JSON.stringify(score)}`,
          },
        });

        this.log(`Lead ${lead.id} pontuado: ${score.total}/100 (${leadAtualizado.temperatura})`);

        if (score.total >= 70) {
          this.log(`Lead ${lead.id} qualificado - avançando para abordagem`);
          await CerebroOrchestrator.delegar(lead.id, 'ABORDAGEM');
        } else if (score.total >= 40) {
          this.log(`Lead ${lead.id} morno - enviando para nutrição`);
          await CerebroOrchestrator.delegar(lead.id, 'NUTRICAO');
        } else {
          this.log(`Lead ${lead.id} frio - mantendo em nutrição`);
        }
      } catch (error) {
        this.log(`Erro ao analisar lead ${lead.id}: ${error}`);
      }
    }

    this.log('Lead scoring concluído.');
  }

  private async calcularScoreICP(lead: any): Promise<any> {
    const score = {
      fit: 0,
      engajamento: 0,
      intencao: 0,
      total: 0,
    };

    if (lead.empresa) score.fit += 15;
    if (lead.cargo) score.fit += 10;
    if (lead.segmento) score.fit += 10;
    if (lead.email) score.fit += 5;
    if (lead.telefone) score.fit += 5;
    if (lead.site) score.fit += 5;

    if (lead.origem === 'WEBSITE') score.engajamento += 15;
    if (lead.origem === 'INDICACAO') score.engajamento += 20;
    if (lead.interacoesCount && lead.interacoesCount > 0) score.engajamento += 10;

    if (lead.scoreBANT) score.intencao += Math.min(lead.scoreBANT / 3, 15);
    if (lead.etapa && lead.etapa !== 'LEAD') score.intencao += 10;

    score.total = Math.min(score.fit + score.engajamento + score.intencao, 100);

    return score;
  }

  private classificarTemperatura(score: number): string {
    if (score >= 70) return 'QUENTE';
    if (score >= 40) return 'MORNO';
    return 'FRIO';
  }

  private definirPrioridade(score: number): string {
    if (score >= 80) return 'ALTA';
    if (score >= 50) return 'MEDIA';
    return 'BAIXA';
  }
}

export const agenteLeadScoring = new AgenteLeadScoring();
