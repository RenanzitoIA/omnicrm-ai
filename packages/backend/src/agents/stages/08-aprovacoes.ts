import { PrismaClient } from '@prisma/client';
import { Agent } from '../base';

const prisma = new PrismaClient();

export class AgenteAprovacoes extends Agent {
  nome = 'Agente de Aprovações';
  cor = '✅';
  etapa = 'APROVACOES';

  async executar(): Promise<void> {
    this.log('Iniciando gestão de aprovações...');

    const propostasPendentes = await prisma.lead.findMany({
      where: {
        etapa: 'PROPOSTA',
        propostaAprovada: null,
        valorProposta: { gt: 0 },
      },
    });

    for (const lead of propostasPendentes) {
      try {
        this.log(`Analisando aprovação para proposta do lead ${lead.id}...`);

        const validacao = await this.validarProposta(lead);
        
        if (validacao.requerAprovacao) {
          await prisma.aprovacao.create({
            data: {
              leadId: lead.id,
              tipo: 'DESCONTO',
              status: 'PENDENTE',
              solicitante: lead.vendedorId || 'SISTEMA',
              aprovador: validacao.aprovadorNecessario,
              motivo: validacao.motivo,
              valorSolicitado: lead.valorProposta,
            },
          });

          this.log(`Aprovação solicitada para lead ${lead.id} - motivo: ${validacao.motivo}`);
        } else {
          await prisma.lead.update({
            where: { id: lead.id },
            data: {
              propostaAprovada: true,
              observacoes: 'Proposta aprovada automaticamente - dentro dos padrões',
            },
          });

          this.log(`Proposta do lead ${lead.id} aprovada automaticamente`);
        }
      } catch (error) {
        this.log(`Erro na aprovação para lead ${lead.id}: ${error}`);
      }
    }

    this.log('Gestão de aprovações concluída.');
  }

  private async validarProposta(lead: any): Promise<any> {
    const valorMaximoSemAprovacao = 10000;
    const descontoMaximo = 0.15;

    if (lead.valorProposta > valorMaximoSemAprovacao) {
      return {
        requerAprovacao: true,
        motivo: `Valor acima de R$ ${valorMaximoSemAprovacao}`,
        aprovadorNecessario: 'GERENTE',
      };
    }

    return {
      requerAprovacao: false,
      motivo: '',
      aprovadorNecessario: null,
    };
  }
}

export const agenteAprovacoes = new AgenteAprovacoes();
