import prisma from '../lib/prisma';

export interface AgentContext {
  leadId?: string;
  acao?: string;
  dados?: any;
}

export interface ResultadoAgente {
  sucesso: boolean;
  mensagem: string;
  delegou?: boolean;
  dados?: any;
}

export abstract class Agent {
  abstract nome: string;
  abstract cor: string;
  abstract etapa: string;

  log(mensagem: string): void {
    console.log(`${this.cor} [${this.nome}] ${mensagem}`);
  }

  async registrarLog(
    leadId: string | null,
    acao: string,
    detalhes?: Record<string, unknown>,
    resultado?: string
  ): Promise<void> {
    await prisma.logAgente.create({
      data: {
        acao,
        detalhes: detalhes as any,
        leadId: leadId || undefined,
        resultado
      }
    });
  }

  async criarInteracao(
    leadId: string,
    canal: string,
    tipo: string,
    mensagem: string,
    etapa?: string
  ): Promise<void> {
    await prisma.interacao.create({
      data: {
        leadId,
        canal,
        tipo,
        mensagem,
        etapa: etapa || this.etapa
      }
    });
  }

  abstract executar(): Promise<void>;
}

export class CerebroOrchestrator {
  private static agentes: Map<string, Agent> = new Map();

  static registrar(nome: string, agente: Agent): void {
    this.agentes.set(nome, agente);
  }

  static getAgente(nome: string): Agent | undefined {
    return this.agentes.get(nome);
  }

  static getTodosAgentes(): Agent[] {
    return Array.from(this.agentes.values());
  }

  static async orquestrar(leadId: string, acao?: string): Promise<void> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) {
      console.log(`[CÉREBRO] Lead não encontrado: ${leadId}`);
      return;
    }

    console.log(`[CÉREBRO] Orquestrando para lead ${leadId}, etapa atual: ${lead.etapaVendas}`);

    const agente = this.getAgentePorEtapa(lead.etapaVendas);
    if (!agente) {
      console.log(`[CÉREBRO] Sem agente para etapa: ${lead.etapaVendas}`);
      return;
    }

    console.log(`[CÉREBRO] Executando agente: ${agente.nome}`);
    
    try {
      await agente.executar();
    } catch (error) {
      console.error(`[CÉREBRO] Erro ao executar ${agente.nome}:`, error);
    }
  }

  static async delegar(leadId: string, proximaEtapa: string): Promise<void> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) return;

    const novoAgente = this.getAgentePorEtapa(proximaEtapa);
    if (!novoAgente) {
      console.log(`[CÉREBRO] Sem agente para etapa: ${proximaEtapa}`);
      return;
    }

    console.log(`[CÉREBRO] Delegando lead ${leadId} de ${lead.etapaVendas} para ${proximaEtapa}`);

    const statusAnterior = this.mapearStatus(proximaEtapa);

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        etapaVendas: proximaEtapa as any,
        status: statusAnterior as any
      }
    });

    await novoAgente.registrarLog(leadId, 'recebeu_delegacao', { 
      de: lead.etapaVendas,
      para: proximaEtapa 
    });

    console.log(`[CÉREBRO] Lead ${leadId} delegado para ${novoAgente.nome}`);
  }

  private static getAgentePorEtapa(etapa: string): Agent | undefined {
    const mapaEtapas: Record<string, string> = {
      'LEAD': 'Agente de Nutrição de Leads',
      'QUALIFICACAO': 'Agente de Lead Scoring',
      'ABORDAGEM': 'Agente Copiloto de Vendas',
      'PROPOSTA': 'Agente de Proposta Comercial',
      'NEGOCIACAO': 'Agente de Aprovações',
      'VENDIDO': 'Agente Copiloto de Atendimento',
      'NUTRICAO': 'Agente de Nutrição de Leads',
      'FECHAMENTO': 'Agente Copiloto de Atendimento',
    };

    const agenteNome = mapaEtapas[etapa];
    if (!agenteNome) return undefined;
    return this.agentes.get(agenteNome);
  }

  private static mapearStatus(etapa: string): string {
    const map: Record<string, string> = {
      'LEAD': 'NOVO',
      'QUALIFICACAO': 'EM_QUALIFICACAO',
      'ABORDAGEM': 'QUALIFICADO',
      'PROPOSTA': 'PROPOSTA_ENVIADA',
      'NEGOCIACAO': 'EM_NEGOCIACAO',
      'VENDIDO': 'CLIENTE',
      'NUTRICAO': 'EM_QUALIFICACAO',
      'FECHAMENTO': 'CLIENTE',
    };
    return map[etapa] || 'NOVO';
  }

  static async rodarTodos(): Promise<void> {
    console.log('[CÉREBRO] ════════════════════════════════════════');
    console.log('[CÉREBRO] INICIANDO CICLO COMPLETO DO FUNIL');
    console.log('[CÉREBRO] ════════════════════════════════════════');

    const etapas = [
      { nome: 'NUTRICAO_LEADS', agente: 'Agente de Nutrição de Leads' },
      { nome: 'LEAD_SCORING', agente: 'Agente de Lead Scoring' },
      { nome: 'PROPOSTA_COMERCIAL', agente: 'Agente de Proposta Comercial' },
      { nome: 'COPILOTO_VENDAS', agente: 'Agente Copiloto de Vendas' },
      { nome: 'ATIVIDADES_FOLLOWUPS', agente: 'Agente de Atividades e Follow-ups Automáticos' },
      { nome: 'COACHING', agente: 'Agente de Coaching' },
      { nome: 'COPILOTO_ATENDIMENTO', agente: 'Agente Copiloto de Atendimento' },
      { nome: 'APROVACOES', agente: 'Agente de Aprovações' },
    ];

    for (const etapa of etapas) {
      const agente = this.agentes.get(etapa.agente);
      if (agente) {
        console.log(`[CÉREBRO] → Executando ${etapa.agente}...`);
        try {
          await agente.executar();
          console.log(`[CÉREBRO] ✓ ${etapa.agente} concluído`);
        } catch (error) {
          console.error(`[CÉREBRO] ✗ ${etapa.agente}: Erro -`, error);
        }
      }
    }

    console.log('[CÉREBRO] ════════════════════════════════════════');
    console.log('[CÉREBRO] CICLO COMPLETO FINALIZADO');
    console.log('[CÉREBRO] ════════════════════════════════════════');
  }
}

export const cerebro = new CerebroOrchestrator();
