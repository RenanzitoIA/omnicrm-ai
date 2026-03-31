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

  async log(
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

  abstract executar(): Promise<ResultadoAgente>;
}

export class CerebroOrchestrator {
  private agentes: Map<string, Agent> = new Map();
  private etapaParaAgente: Map<string, string> = new Map([
    ['LEAD', 'Prospector'],
    ['INTERESSADO', 'Qualificador'],
    ['NEGOCIACAO', 'Abordador'],
    ['PROPOSTA', 'Propositor'],
    ['NEGOCIACAO', 'Negociador'],
    ['VENDIDO', 'Closer']
  ]);

  registrar(nome: string, agente: Agent): void {
    this.agentes.set(nome, agente);
  }

  async orquestrar(leadId: string, acao?: string): Promise<void> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) {
      console.log(`[CÉREBRO] Lead não encontrado: ${leadId}`);
      return;
    }

    console.log(`[CÉREBRO] Orquestrando para lead ${leadId}, etapa atual: ${lead.etapaVendas}`);

    const agenteNome = this.etapaParaAgente.get(lead.etapaVendas);
    if (!agenteNome) {
      console.log(`[CÉREBRO] Sem agente para etapa: ${lead.etapaVendas}`);
      return;
    }

    const agente = this.agentes.get(agenteNome);
    if (!agente) {
      console.log(`[CÉREBRO] Agente não encontrado: ${agenteNome}`);
      return;
    }

    console.log(`[CÉREBRO] Executando agente: ${agenteNome}`);
    
    try {
      await agente.executar();
    } catch (error) {
      console.error(`[CÉREBRO] Erro ao executar ${agenteNome}:`, error);
    }
  }

  async delegar(leadId: string, proximaEtapa: string): Promise<void> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) return;

    const novoAgenteNome = this.etapaParaAgente.get(proximaEtapa);
    if (!novoAgenteNome) {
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

    const agente = this.agentes.get(novoAgenteNome);
    if (agente) {
      await agente.log(leadId, 'recebeu_delegacao', { 
        de: lead.etapaVendas,
        para: proximaEtapa 
      });
    }

    console.log(`[CÉREBRO] Lead ${leadId} delegado para ${novoAgenteNome}`);
  }

  private mapearStatus(etapa: string): string {
    const map: Record<string, string> = {
      'LEAD': 'NOVO',
      'INTERESSADO': 'QUALIFICADO',
      'NEGOCIACAO': 'EM_NEGOCIACAO',
      'VENDIDO': 'CLIENTE'
    };
    return map[etapa] || 'NOVO';
  }

  async rodarTodos(): Promise<void> {
    console.log('[CÉREBRO] ════════════════════════════════════════');
    console.log('[CÉREBRO] INICIANDO CICLO COMPLETO DO FUNIL');
    console.log('[CÉREBRO] ════════════════════════════════════════');

    const etapas = [
      { nome: 'LEAD', agente: 'Prospector' },
      { nome: 'INTERESSADO', agente: 'Qualificador' },
      { nome: 'NEGOCIACAO', agente: 'Negociador' },
      { nome: 'VENDIDO', agente: 'Closer' }
    ];

    for (const etapa of etapas) {
      const agente = this.agentes.get(etapa.agente);
      if (agente) {
        console.log(`[CÉREBRO] → Executando ${etapa.agente}...`);
        try {
          const resultado = await agente.executar();
          console.log(`[CÉREBRO] ✓ ${etapa.agente}: ${resultado.mensagem}`);
        } catch (error) {
          console.error(`[CÉREBRO] ✗ ${etapa.agente}: Erro -`, error);
        }
      }
    }

    console.log('[CÉREBRO] ════════════════════════════════════════');
    console.log('[CÉREBRO] CICLO COMPLETO FINALIZADO');
    console.log('[CÉREBRO] ════════════════════════════════════════');
  }

  getAgentes(): string[] {
    return Array.from(this.agentes.keys());
  }

  getEtapas(): string[] {
    return Array.from(this.etapaParaAgente.keys());
  }
}

export const cerebro = new CerebroOrchestrator();