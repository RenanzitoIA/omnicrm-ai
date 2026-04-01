import { PrismaClient } from '@prisma/client';
import { Agent, CerebroOrchestrator } from '../base';

const prisma = new PrismaClient();

export class AgenteNutricaoLeads extends Agent {
  nome = 'Agente de Nutrição de Leads';
  cor = '🌱';
  etapa = 'NUTRICAO_LEADS';

  async executar(): Promise<void> {
    this.log('Iniciando nutrição e enriquecimento de leads...');

    const leads = await prisma.lead.findMany({
      where: {
        etapa: 'LEAD',
        OR: [
          { nome: null },
          { nome: '' },
          { empresa: null },
          { empresa: '' },
          { email: null },
          { email: '' },
        ],
      },
    });

    for (const lead of leads) {
      try {
        this.log(`Enriquecendo lead ${lead.id}...`);

        const dadosEnriquecidos = await this.enriquecerDados(lead);
        const leadAtualizado = await prisma.lead.update({
          where: { id: lead.id },
          data: {
            ...dadosEnriquecidos,
            scoreNutricao: dadosEnriquecidos.scoreNutricao || 0,
          },
        });

        await prisma.interacao.create({
          data: {
            leadId: lead.id,
            agente: this.nome,
            tipo: 'ENRIQUECIMENTO',
            conteudo: `Dados enriquecidos: ${JSON.stringify(dadosEnriquecidos)}`,
          },
        });

        if (leadAtualizado.scoreNutricao > 50) {
          this.log(`Lead ${lead.id} enriquecido com sucesso, score: ${leadAtualizado.scoreNutricao}`);
          await CerebroOrchestrator.delegar(lead.id, 'QUALIFICACAO');
        }
      } catch (error) {
        this.log(`Erro ao enriquecer lead ${lead.id}: ${error}`);
      }
    }

    this.log('Nutrição de leads concluída.');
  }

  private async enriquecerDados(lead: any): Promise<any> {
    const dados: any = {};

    if (!lead.nome || lead.nome === '') {
      dados.nome = await this.extrairNome(lead);
    }

    if (!lead.empresa || lead.empresa === '') {
      dados.empresa = await this.extrairEmpresa(lead);
    }

    if (!lead.email || lead.email === '') {
      dados.email = await this.extrairEmail(lead);
    }

    dados.scoreNutricao = this.calcularScoreNutricao(lead, dados);

    return dados;
  }

  private async extrairNome(lead: any): Promise<string> {
    return `Contato ${lead.id}`;
  }

  private async extrairEmpresa(lead: any): Promise<string> {
    return 'Empresa não identificada';
  }

  private async extrairEmail(lead: any): Promise<string> {
    return '';
  }

  private calcularScoreNutricao(lead: any, dados: any): number {
    let score = 0;
    if (dados.nome && dados.nome !== `Contato ${lead.id}`) score += 20;
    if (dados.empresa && dados.empresa !== 'Empresa não identificada') score += 20;
    if (dados.email) score += 20;
    if (lead.telefone) score += 20;
    if (lead.origem) score += 20;
    return score;
  }
}

export const agenteNutricaoLeads = new AgenteNutricaoLeads();
