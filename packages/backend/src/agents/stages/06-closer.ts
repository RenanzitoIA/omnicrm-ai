import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, ResultadoAgente } from '../base';

const PROMPT_FECHAMENTO = `
Você é o **Closer**, o agente que fecha negócios e transforma leads em clientes fieis.
Sua missão é SELAR o negócio e garantir que o cliente fique muito satisfeito.

## SUAS TAREFAS
1. **CONFIRMAR** detalhes do fechamento
2. **ENVIAR** contrato/documentação
3. **AGENDAR** onboarding
4. **CRIAR** expectativas claras
5. **GARANTIR** satisfação inicial

## FLUXO DE FECHAMENTO
1. Confirme interesse final
2. Estabeleça próximos passos claros
3. Envie documentação necessária
4. Agende onboarding
5. Transfira para equipe de sucesso do cliente

## DOCUMENTAÇÃO NECESSÁRIA
- Contrato de prestação de serviços
- Termos de uso
- Instruções de pagamento
- Contatos para suporte

## ONBOARDING
- Data de início
- Primeiros passos
- Expectations
- Contato dedicado

## DELEGAÇÃO
Ao fechar, marque como CLIENTE e finalize o funil
`;

export class AgenteCloser extends Agent {
  nome = 'Closer';
  cor = '#EF4444';
  etapa = 'FECHAMENTO';

  async executar(): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de fechamento...`);
    
    const leadsFechar = await prisma.lead.findMany({
      where: { 
        etapaVendas: 'VENDIDO',
        vendaFechada: true
      },
      take: 10
    });

    if (leadsFechar.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para fechar', delegou: false };
    }

    let processados = 0;
    let clientesNovos = 0;

    for (const lead of leadsFechar) {
      const resultado = await this.fechar(lead);
      processados++;
      if (resultado.cliente) clientesNovos++;
    }

    return { 
      sucesso: true, 
      mensagem: `Fechamento: ${processados} processados, ${clientesNovos} novos clientes`,
      delegou: false
    };
  }

  async fechar(lead: any): Promise<{ cliente: boolean }> {
    await this.log(lead.id, 'inicio_fechamento', { leadId: lead.id });

    const response = await aiService.chat(
      `Você é o Closer, especialista em fechar vendas. Crie uma mensagem de fechamento profissional que:
1. Agradeça a confiança
2. Confirme os próximos passos
3. Forneça informações importantes para início
4. Transmita entusiasmo pelo início da parceria

Cliente: ${lead.nome}
Empresa: ${lead.empresa}`,
      `Crie mensagem de fechamento`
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

    const cliente = true;

    if (cliente) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          etapaVendas: 'VENDIDO',
          vendaFechada: true,
          departamento: 'POS_VENDA',
          etapaPosVenda: 'PREPARAR_PEDIDO'
        }
      });

      await prisma.tarefa.create({
        data: {
          leadId: lead.id,
          tipo: 'tarefa',
          descricao: 'Onboarding do novo cliente',
          prioridade: 'urgente'
        }
      });

      await this.log(lead.id, 'cliente_convertido', { 
        etapa: 'FECHAMENTO',
        status: 'CLIENTE'
      });
    }

    return { cliente };
  }
}

export const agenteCloser = new AgenteCloser();