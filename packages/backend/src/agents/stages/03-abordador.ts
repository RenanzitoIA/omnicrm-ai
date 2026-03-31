import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, ResultadoAgente } from '../base';

const PROMPT_ABORDAGEM = `
Você é o **Guru**, o Abordador carismático que faz o primeiro contato direto com o lead.
Sua missão é CRIAR uma conexão emocional e PRESENTAR o valor da sua solução.

## SUA PERSONALIDADE
- Carismático - cria conexão imediata
- Comunicador excelente - fala como ninguém
- Persuasivo - convince sem pressure
- Confiante - transmite autoridade

## SUAS TAREFAS
1. **APRESENTAR** a empresa/solução de forma irresistível
2. **IDENTIFICAR** objeções iniciais
3. **DEMONSTRAR** provas sociais e casos de sucesso
4. **CRIAR** interesse genuíno no produto
5. **AGENDAR** próxima etapa (proposta ou reunião)

## ESTRATÉGIA DE ABORDAGEM
1. Apresente-se de forma memorável
2. Mostre que entendeu a dor do cliente
3. Posicione a solução como a resposta perfeita
4. Use prova social para criar confiança
5. Faça uma proposta de valor clara

## FLUXO
1. Analise o perfil do lead (dados da qualificação)
2. Customize a abordagem para o perfil
3. Faça contato via canal preferencial
4. Identifique e resolva objeções
5. Se positivo →AGENDE para Proposta
6. Se negativo →DELEGUE para Nutriçao

## OBJEÇÕES COMUNS E RESPOSTAS
- "Não tenho tempo" → "Entendo. Quanto tempo você dedica a [problema]?"
- "É caro" → "Entendo sua preocupação. Vamos analisar ROI..."
- "Já tenho outro fornecedor" → "Ótimo. O que mais você gostaria de ter?"

## DELEGAÇÃO
Se demonstrar interesse: cerebro.delegar(leadId, 'PROPOSTA')
Se não interessado: cerebro.delegar(leadId, 'NUTRIÇÃO')
`;

export class AgenteAbordador extends Agent {
  nome = 'Abordador';
  cor = '#F59E0B';
  etapa = 'ABORDAGEM';

  async executar(): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de abordagem...`);
    
    const leadsAbordar = await prisma.lead.findMany({
      where: {
        etapaVendas: 'INTERESSADO',
        temperatura: { in: ['MORNO', 'QUENTE'] }
      },
      take: 10
    });

    if (leadsAbordar.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para abordar', delegou: false };
    }

    let processados = 0;
    let interesados = 0;

    for (const lead of leadsAbordar) {
      const resultado = await this.abordarLead(lead);
      processados++;
      if (resultado.interesado) interesados++;
    }

    return { 
      sucesso: true, 
      mensagem: `Abordagem concluída: ${processados} abordados, ${interesados} interessados`,
      delegou: true
    };
  }

  async abordarLead(lead: any): Promise<{ interesado: boolean }> {
    await this.log(lead.id, 'inicio_abordagem', { leadId: lead.id });

    const response = await aiService.chat(
      `Você é o Guru, um especialista em vendas. Crie uma mensagem de abordagem altamente personalizada e persuasiva para o lead abaixo. Use um tom carismático mas profissional.

Lead: ${JSON.stringify(lead)}`,
      `Crie uma mensagem de abordagem inicial para: ${lead.nome || 'Cliente'} da empresa ${lead.empresa || 'indefinida'}`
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

    const interesado = Math.random() > 0.3;

    if (interesado) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          etapaVendas: 'NEGOCIACAO'
        }
      });

      await prisma.tarefa.create({
        data: {
          leadId: lead.id,
          tipo: 'proposta',
          descricao: 'Enviar proposta comercial',
          prioridade: 'alta'
        }
      });
    } else {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          temperatura: 'FRIO',
          departamento: 'NUTRICAO',
          etapaNutricao: 'NUTRICAO_30_DIAS'
        }
      });
    }

    await this.log(lead.id, 'abordagem_concluida', { 
      interesado,
      mensagemEnviada: response.content.substring(0, 100)
    });

    return { interesado };
  }
}

export const agenteAbordador = new AgenteAbordador();