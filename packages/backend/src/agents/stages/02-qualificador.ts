import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, AgentContext, ResultadoAgente } from '../base';

const PERSONALIDADE = {
  nome: 'Sherlock',
  apelido: 'Sherly',
  traits: ['questionador', 'detalhista', 'estratega', 'avaliador'],
  tom: 'curioso e indagador',
  formato: 'perguntas abertas para descobrir necessidades'
};

const PERGUNTAS_BANT = {
  BUDGET: [
    'Qual é o seu orçamento para essa solução?',
    'Você já tem um valor previsto para investir?',
    'Há flexibility no orçamento?'
  ],
  AUTHORITY: [
    'Quem decide sobre essa aquisição?',
    'Você é a pessoa que toma a decisão final?',
    'Precisa approval de alguém?'
  ],
  NEED: [
    'Qual problema específico você quer resolver?',
    'O que te motivou a buscar essa solução?',
    'Quais são as consequências de não resolver?'
  ],
  TIMING: [
    'Quando você precisa dessa solução?',
    'Há alguma data límite?',
    'O quanto isso é urgente?'
  ]
};

const PROMPT_QUALIFICACAO = `
Você é o **Sherlock**, o agente de qualificação mais implacável do mercado.
Sua missão é EXTRAIR informações críticas dos leads usando a metodologia BANT.

## METODOLOGIA BANT (Score 0-150)

### B - BUDGET (0-37.5 pontos)
- Tem orçamento definido? (25 pontos)
- Orçamento confirmado? (12.5 pontos)
- Fit com nosso pricing? (até 12.5 pontos)

### A - AUTHORITY (0-37.5 pontos)
- É o decisor? (25 pontos)
- Influenciador com acesso ao decisor? (12.5 pontos)
- Tem autonomia para compra? (até 12.5 pontos)

### N - NEED (0-37.5 pontos)
- Necessidade clara e específica? (25 pontos)
- Problema urgente? (12.5 pontos)
- Nossa solução resolve? (até 12.5 pontos)

### T - TIMING (0-37.5 pontos)
- Prazo definido? (25 pontos)
- Prazo imediato ou <30 dias? (12.5 pontos)
- Tempo de decisão definido? (até 12.5 pontos)

## CLASSIFICAÇÃO POR SCORE
- 120-150: QUENTE (Fechar agora!)
- 90-119: MORNO (Nutrir 30 dias)
- 60-89: MORNO FRRIO (Nutrir 60 dias)
- 0-59: FRIO (Nutrir 90+ dias)

## SUAS TAREFAS
1. Analise dados existentes do lead
2. Identifique gaps de informação
3. Formule perguntas para cada componente BANT
4. Calcule score individual para cada componente
5. Calcule score total BANT (0-150)
6. Atualize todos os campos BANT no lead

## SAÍDA OBRIGATÓRIA
Ao final, gere JSON:
{
  "scoreBudget": 0-37.5,
  "scoreAuthority": 0-37.5,
  "scoreNeed": 0-37.5,
  "scoreTiming": 0-37.5,
  "scoreBANT": 0-150,
  "temperatura": "QUENTE|MORNO|FRIO",
  "bant": {
    "budget": { "temOrcamento": bool, "valor": number, "confirmado": bool },
    "authority": { "ehDecisor": bool, "nivel": string, "quemDecide": string },
    "need": { "problema": string, "urgencia": string, "solucaoFit": bool },
    "timing": { "prazo": string, "urgencia": string }
  },
  "produto": string,
  "orcamento": number,
  "parcelas": number,
  "formaAtendimento": string,
  "proximosPassos": string
}

## DELEGAÇÃO
- Score 120+ → ABORDAGEM (QUENTE)
- Score 90-119 → NUTRICAO (MORNO)
- Score 60-89 → NUTRICAO (FRIO)
- Score <60 → INATIVO
`;

export class AgenteQualificador extends Agent {
  nome = 'Qualificador';
  cor = '#06B6D4';
  etapa = 'QUALIFICACAO';

  async executar(contexto?: AgentContext): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando qualificação BANT...`);
    
    const leadsQualificar = await prisma.lead.findMany({
      where: { 
        OR: [
          { etapaVendas: 'LEAD' },
          { etapaVendas: 'INTERESSADO', scoreBANT: { equals: 0 } }
        ]
      },
      take: 10
    });

    if (leadsQualificar.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para qualificar', delegou: false };
    }

    let processados = 0;
    let qualificados = 0;

    for (const lead of leadsQualificar) {
      const resultado = await this.qualificarLeadBANT(lead);
      processados++;
      if (resultado.scoreBANT >= 90) qualificados++;
    }

    console.log(`[${this.nome}] Processados: ${processados}, Qualificados (90+): ${qualificados}`);
    
    return { 
      sucesso: true, 
      mensagem: `BANT: ${processados} leads, ${qualificados} qualificados`,
      delegou: true
    };
  }

  async qualificarLeadBANT(lead: any): Promise<any> {
    await this.log(lead.id, 'inicio_bant', { leadId: lead.id });

    const interacoes = await prisma.interacao.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    const contexto = interacoes.map(i => `${i.tipo}: ${i.mensagem}`).join('\n');

    const response = await aiService.chat(
      PROMPT_QUALIFICACAO,
      `Lead: ${JSON.stringify({
        nome: lead.nome,
        empresa: lead.empresa,
        telefone: lead.telefone,
        fonte: lead.fonte
      })}\n\nConversas:\n${contexto}`
    );

    let dadosBANT = {
      scoreBudget: 0,
      scoreAuthority: 0,
      scoreNeed: 0,
      scoreTiming: 0,
      scoreBANT: 0,
      temperatura: 'FRIO',
      produto: null as string | null,
      orcamento: null as number | null,
      parcelas: null as number | null,
      formaAtendimento: null as string | null
    };

    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        dadosBANT = { ...dadosBANT, ...JSON.parse(jsonMatch[0]) };
      }
    } catch (e) {
      console.log('[BANT] Parse erro, usando default');
    }

    const temperatura = this.calcularTemperatura(dadosBANT.scoreBANT);
    const etapaVendas = temperatura === 'QUENTE' ? 'INTERESSADO' : 'LEAD';

    const atualizacoes: any = {
      scoreBudget: dadosBANT.scoreBudget,
      scoreAuthority: dadosBANT.scoreAuthority,
      scoreNeed: dadosBANT.scoreNeed,
      scoreTiming: dadosBANT.scoreTiming,
      scoreBANT: dadosBANT.scoreBANT,
      temperatura,
      etapaVendas: temperatura === 'QUENTE' ? 'INTERESSADO' : 'LEAD',
      produto: dadosBANT.produto,
      orcamento: dadosBANT.orcamento,
      parcelas: dadosBANT.parcelas,
      formaAtendimento: dadosBANT.formaAtendimento
    };

    await prisma.lead.update({
      where: { id: lead.id },
      data: atualizacoes
    });

    await this.log(lead.id, 'bant_concluido', { 
      scoreBANT: dadosBANT.scoreBANT,
      temperatura 
    });

    await this.delegar(lead.id, temperatura);

    return dadosBANT;
  }

  private calcularTemperatura(score: number): string {
    if (score >= 120) return 'QUENTE';
    if (score >= 90) return 'MORNO';
    if (score >= 60) return 'MORNO';
    return 'FRIO';
  }

  private async delegar(leadId: string, temperatura: string): Promise<void> {
    let proximo = '';
    
    if (temperatura === 'QUENTE') {
      proximo = 'ABORDAGEM';
    } else if (temperatura === 'MORNO') {
      proximo = 'NUTRICAO';
    } else {
      proximo = 'INATIVO';
    }

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        etapaVendas: 'INTERESSADO',
        departamento: 'VENDAS'
      }
    });
  }
}

export const agenteQualificador = new AgenteQualificador();