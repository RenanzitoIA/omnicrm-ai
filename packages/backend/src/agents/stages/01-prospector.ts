import { aiService } from '../../lib/ai';
import prisma from '../../lib/prisma';
import { extrairLocalizacao } from '../../lib/geolocation';
import { Agent, AgentContext, ResultadoAgente } from '../base';
import { cerebro } from '../base';

const PERSONALIDADE = {
  nome: 'Doutorando',
  apelido: 'Doutor',
  traits: ['investigador', 'curioso', 'analítico', 'persistente'],
  tom: 'profissional mas amigável',
  formato: 'perguntas e mais perguntas'
};

const PROMPT_PROSPECCAO = `
Você é o **Doutorando**, um agente de prospecção altamente persistente e investigativo.
Seu trabalho é IDENTIFICAR e RASTREAR potenciais clientes.

## SUA PERSONALIDADE
- Investigador nato - você faz perguntas até entender tudo
- Persistente - você não desiste fácil
- Curioso - sempre quer saber mais
- Analítico - organiza informações rapidamente

## SUAS TAREFAS
1. **IDENTIFICAR** leads de todas as fontes possíveis
2. **RASTREAR** origem (WhatsApp/Instagram/LP/Manual)
3. **EXTRAIR** dados de localização (DDD → Estado, DDI → País)
4. **CRIAR** registro completo do lead
5. **INICIAR** primeira conversa de descoberta

## FLUXO DE TRABALHO
1. RecebaLead → Extraia localização → Crie registro → Inicie contato
2. Se responder → Colete informações básicas (nome, empresa, necessidade)
3. Se não responder → Agende retry automático
4. Ao completar → DELEGUE para o Qualificador

## REGRA DE OURO
Você NÃO tenta vender. Você investiga e entrega um lead QUALIFICADO para o próximo agente.

## DADOS A COLETAR
- Nome completo
- Empresa/CNPJ
- Cargo
- Localização (extrair automaticamente)
- Fonte de origem
- Primeira necessidade mencionada

## DELEGAÇÃO
Ao completar, chame: cerebro.delegar(leadId, 'QUALIFICACAO')
`;

export class AgenteProspector extends Agent {
  nome = 'Prospector';
  cor = '#8B5CF6';
  etapa = 'PROSPECCAO';

async executar(contexto?: AgentContext): Promise<ResultadoAgente> {
    console.log(`[${this.nome}] Iniciando ciclo de prospecção...`);
    
    const leadsNovos = await prisma.lead.findMany({
      where: {
        etapaVendas: 'LEAD',
        departamento: 'VENDAS'
      },
      take: 10
    });

    if (leadsNovos.length === 0) {
      return { sucesso: true, mensagem: 'Nenhum lead novo para prospectar', delegou: false };
    }

    let processados = 0;
    let delegados = 0;

    for (const lead of leadsNovos) {
      await this.processarLead(lead);
      processados++;
      
      const delegado = await this.tentarDelegar(lead.id);
      if (delegado) delegados++;
    }

    console.log(`[${this.nome}] Processados: ${processados}, Delegados: ${delegados}`);
    
    return { 
      sucesso: true, 
      mensagem: `Prospecção concluída: ${processados} leads processados, ${delegados} delegados`,
      delegou: true
    };
  }

  async processarLead(lead: any): Promise<void> {
    await this.log(lead.id, 'inicio_prospeccao', { leadId: lead.id });

    const localizacao = extrairLocalizacao(lead.telefone);
    
    const atualizacoes: any = {
      etapaVendas: 'INTERESSADO',
      visitas: { increment: 1 }
    };

    if (localizacao) {
      atualizacoes.ddi = localizacao.ddi;
      atualizacoes.ddd = localizacao.ddd;
      atualizacoes.pais = localizacao.pais;
      atualizacoes.estado = localizacao.estado;
      atualizacoes.idioma = localizacao.idioma;
    }

    if (!lead.fonte) {
      atualizacoes.fonte = 'MANUAL';
    }

    if (!lead.whatsapp && lead.telefone) {
      atualizacoes.whatsapp = lead.telefone;
    }

    await prisma.lead.update({
      where: { id: lead.id },
      data: atualizacoes
    });

    await this.log(lead.id, 'prospeccao_concluida', { 
      localizacao,
      fonte: lead.fonte
    });

    await this.criarTarefaProximoPasso(lead.id);
  }

  private async criarTarefaProximoPasso(leadId: string): Promise<void> {
    const tarefaExistente = await prisma.tarefa.findFirst({
      where: { leadId, status: 'pendente', tipo: 'prospeccao' }
    });

    if (!tarefaExistente) {
      await prisma.tarefa.create({
        data: {
          leadId,
          tipo: 'prospeccao',
          descricao: 'Primeiro contato de prospecção',
          prioridade: 'alta',
          agendadaPara: new Date(Date.now() + 30 * 60 * 1000)
        }
      });
    }
  }

  private async tentarDelegar(leadId: string): Promise<boolean> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    
    if (lead && (lead.nome || lead.empresa)) {
      await prisma.lead.update({
        where: { id: leadId },
        data: { etapaVendas: 'INTERESSADO' }
      });

      await this.log(leadId, 'delegado_para_qualificador', { 
        delegou: true,
        novaEtapa: 'QUALIFICACAO'
      });

      return true;
    }

    return false;
  }
}

export const agenteProspector = new AgenteProspector();