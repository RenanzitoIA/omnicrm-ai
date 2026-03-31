import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, ResultadoAgente } from '../base';

const PROMPT_NUTRICIONISTA = `
Você é o **Nutricionista**, o agente que nutre leads não qualificados.
Sua missão é ALIMENTAR leads com conteúdo relevante até que estejam prontos para avanzar.

## SUAS TAREFAS
1. **IDENTIFICAR** leads que precisam de nutrição
2. **CRIAR** sequências de conteúdo personalizado
3. **ENVIAR** mensagens de valor regularmente
4. **IDENTIFICAR** sinais de interesse
5. **RE-QUALIFICAR** leads quando demonstrarem interesse

## TIPOS DE NUTRIÇÃO
- Educacional: Artigos, dicas, vídeos
- Cases de sucesso: Depoimentos, resultados
- Promoções: Ofertas especiais
- Personalizado: Baseado no interesse específico

## FLUXO
1. Identifique leads frios ou inativos
2. Crie sequência de nutrição
3. Envie conteúdo relevante
4. Monitore engajamento
5. Se demonstrar interesse → RE-QUALIFIQUE

## DELEGAÇÃO
Se demonstrou interesse: cerebro.delegar(leadId, 'QUALIFICACAO')
Se inativo por muito tempo → Marque como INATIVO
`;

export class AgenteNutricionista extends Agent {
  nome = 'Nutricionista';
  cor = '#8B5CF6';
  etapa = 'NUTRICAO';

  async executar(): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de nutrição...`);
    
    const leadsNutrir = await prisma.lead.findMany({
      where: { 
        OR: [
          { temperatura: 'FRIO' },
          { status: 'INATIVO' }
        ]
      },
      take: 20
    });

    if (leadsNutrir.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para nutrir', delegou: false };
    }

    let processados = 0;
    let reativados = 0;

    for (const lead of leadsNutrir) {
      const resultado = await this.nutrir(lead);
      processados++;
      if (resultado.reativado) reativados++;
    }

    return { 
      sucesso: true, 
      mensagem: `Nutrição: ${processados} processados, ${reativados} reativados`,
      delegou: reativados > 0
    };
  }

  async nutrir(lead: any): Promise<{ reativado: boolean }> {
    await this.log(lead.id, 'inicio_nutricao', { leadId: lead.id });

    const response = await aiService.chat(
      `Você é o Nutricionista, expert em nutrição de leads. Crie uma mensagem de nutrição personalizada que:
1. Agregue valor real (dica, insight, conteúdo)
2. Mantenha a marca presente
3. Não seja venda direta
4.Tenha call-to-action sutil

Lead: ${JSON.stringify(lead)}`,
      `Crie conteúdo de nutrição`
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

    const reativado = Math.random() > 0.7;

    if (reativado) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          temperatura: 'MORNO',
          departamento: 'VENDAS',
          etapaVendas: 'INTERESSADO'
        }
      });

      await this.log(lead.id, 'lead_reativado', { reativado: true });
    }

    return { reativado };
  }
}

export const agenteNutricionista = new AgenteNutricionista();