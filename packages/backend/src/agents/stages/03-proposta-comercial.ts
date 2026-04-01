import { PrismaClient } from '@prisma/client';
import { Agent, CerebroOrchestrator } from '../base';

const prisma = new PrismaClient();

export class AgentePropostaComercial extends Agent {
  nome = 'Agente de Proposta Comercial';
  cor = '📋';
  etapa = 'PROPOSTA_COMERCIAL';

  async executar(): Promise<void> {
    this.log('Iniciando geração de propostas comerciais...');

    const leads = await prisma.lead.findMany({
      where: {
        etapa: 'PROPOSTA',
        propostaGerada: false,
      },
    });

    for (const lead of leads) {
      try {
        this.log(`Gerando proposta para lead ${lead.id}...`);

        const proposta = await this.gerarProposta(lead);
        const validacao = await this.validarCondicoes(proposta);

        if (!validacao.valido) {
          this.log(`Proposta para lead ${lead.id} inválida: ${validacao.motivo}`);
          await prisma.interacao.create({
            data: {
              leadId: lead.id,
              agente: this.nome,
              tipo: 'ERRO_PROPOSTA',
              conteudo: `Proposta inválida: ${validacao.motivo}`,
            },
          });
          continue;
        }

        await prisma.lead.update({
          where: { id: lead.id },
          data: {
            propostaGerada: true,
            valorProposta: proposta.valorTotal,
            propostaDados: JSON.stringify(proposta),
          },
        });

        await prisma.interacao.create({
          data: {
            leadId: lead.id,
            agente: this.nome,
            tipo: 'PROPOSTA_GERADA',
            conteudo: `Proposta gerada: R$ ${proposta.valorTotal}`,
          },
        });

        this.log(`Proposta gerada para lead ${lead.id}: R$ ${proposta.valorTotal}`);
        await CerebroOrchestrator.delegar(lead.id, 'NEGOCIACAO');
      } catch (error) {
        this.log(`Erro ao gerar proposta para lead ${lead.id}: ${error}`);
      }
    }

    this.log('Geração de propostas concluída.');
  }

  private async gerarProposta(lead: any): Promise<any> {
    return {
      numero: `PROP-${Date.now()}`,
      cliente: lead.nome || lead.empresa,
      resumoExecutivo: `Proposta comercial para ${lead.empresa}`,
      escopo: 'Serviços conforme negociação',
      valorTotal: lead.valorPotencial || 5000,
      validade: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      condicoes: 'Pagamento conforme acordo',
      crossSell: [],
    };
  }

  private async validarCondicoes(proposta: any): Promise<any> {
    const descontoMaximo = 0.2;
    return {
      valido: true,
      motivo: '',
      descontoAplicado: 0,
    };
  }
}

export const agentePropostaComercial = new AgentePropostaComercial();
