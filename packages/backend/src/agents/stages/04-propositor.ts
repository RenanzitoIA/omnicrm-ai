import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { Agent, ResultadoAgente } from '../base';

const PROMPT_PROPOSTA = `
Você é o **Arquiteto**, o especialista em criar propostas irresistíveis.
Sua missão é CONSTRUIR a melhor proposta possível baseada nas necessidades do cliente.

## SUA PERSONALIDADE
- Analítico - entende cada detalhe do需求
- Criativo - cria soluções únicas
- Estruturado - apresenta de forma clara
- Preciso - não deixa brechas

## SUAS TAREFAS
1. **ANALISAR** dados do lead (necessidades, orçamento, problemas)
2. **ESTRUTURAR** proposta personalizada
3. **CALCULAR** investimento necessário
4. **DEFINIR** validade e condições
5. **CRIAR** apresentação profissional

## ESTRUTURA DE PROPOSTA
1. Resumo Executivo
2. Diagnóstico do Problema
3. Solução Proposta
4. Escopo e Entregas
5. Investimento
6. Cronograma
7. Condições Gerais
8. Próximos Passos

## FLUXO
1. Busque todos os dados do lead (qualificação, interações)
2. Identifique principais necessidades e problemas
3. Crie proposta personalizada
4. Apresente de forma clara e profissional
5. Se aceita →DELEGUE para Negociador
6. Se rejeitada →DELEGUE para Negociador (objeção)

## DELEGAÇÃO
Se proposta aceita: cerebro.delegar(leadId, 'NEGOCIACAO')
Se proposta rejeitada: cerebro.delegar(leadId, 'NEGOCIACAO')
`;

export class AgentePropositor extends Agent {
  nome = 'Propositor';
  cor = '#EC4899';
  etapa = 'PROPOSTA';

  async executar(): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de propostas...`);
    
    const leadsProposta = await prisma.lead.findMany({
      where: { 
        etapaVendas: 'NEGOCIACAO',
        departamento: 'VENDAS'
      },
      take: 10
    });

    if (leadsProposta.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead para criar proposta', delegou: false };
    }

    let processados = 0;
    let propostasCriadas = 0;

    for (const lead of leadsProposta) {
      await this.criarProposta(lead);
      processados++;
      propostasCriadas++;
    }

    return { 
      sucesso: true, 
      mensagem: `Propostas criadas: ${propostasCriadas}`,
      delegou: true
    };
  }

  async criarProposta(lead: any): Promise<void> {
    await this.log(lead.id, 'inicio_proposta', { leadId: lead.id });

    const response = await aiService.chat(
      `Você é um especialista em propostas comerciais. Crie uma proposta comercial completa e profissional em JSON com a estrutura abaixo:

{
  "titulo": "Título da proposta",
  "descricao": "Resumo executivo",
  "itens": [{"descricao": "Item 1", "valor": 1000}, {"descricao": "Item 2", "valor": 2000}],
  "valorTotal": 3000,
  "validade": "7 dias",
  "condicoes": "50% entrada, 50% entrega"
}

Lead: ${JSON.stringify(lead)}`,
      `Crie uma proposta comercial para ${lead.nome || 'cliente'}`
    );

    let propostaData = {
      titulo: `Proposta para ${lead.nome || lead.empresa || 'Cliente'}`,
      descricao: 'Proposta comercial personalizada',
      valorTotal: lead.orcamento || 5000,
      validade: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      condicoes: '50% entrada, 50% conclusão'
    };

    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        propostaData = { ...propostaData, ...JSON.parse(jsonMatch[0]) };
      }
    } catch (e) {
      console.log('[Propositor] Parse erro, usando padrão');
    }

    const proposta = await prisma.proposta.create({
      data: {
        leadId: lead.id,
        titulo: propostaData.titulo,
        descricao: propostaData.descricao,
        valor: propostaData.valorTotal,
        validade: typeof propostaData.validade === 'string' 
          ? new Date(propostaData.validade) 
          : propostaData.validade,
        status: 'enviada',
        enviadaEm: new Date()
      }
    });

    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        etapaVendas: 'NEGOCIACAO'
      }
    });

    await prisma.interacao.create({
      data: {
        leadId: lead.id,
        canal: 'sistema',
        tipo: 'sistema',
        mensagem: `Proposta #${proposta.id} criada e enviada`,
        etapa: this.etapa
      }
    });

    await this.log(lead.id, 'proposta_criada', { 
      propostaId: proposta.id,
      valor: propostaData.valorTotal
    });

    await this.delegar(lead.id, 'NEGOCIACAO');
  }

  private async delegar(leadId: string, proximaEtapa: string): Promise<void> {
    await prisma.lead.update({
      where: { id: leadId },
      data: { 
        etapaVendas: 'NEGOCIACAO',
        departamento: 'VENDAS'
      }
    });
  }
}

export const agentePropositor = new AgentePropositor();