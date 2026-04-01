import { CerebroOrchestrator } from './base';
import { agenteNutricaoLeads } from './stages/01-nutricao-leads';
import { agenteLeadScoring } from './stages/02-lead-scoring';
import { agentePropostaComercial } from './stages/03-proposta-comercial';
import { agenteCopilotoVendas } from './stages/04-copiloto-vendas';
import { agenteAtividadesFollowups } from './stages/05-atividades-followups';
import { agenteCoaching } from './stages/06-coaching';
import { agenteCopilotoAtendimento } from './stages/07-copiloto-atendimento';
import { agenteAprovacoes } from './stages/08-aprovacoes';

export function registrarTodosAgentes(): void {
  CerebroOrchestrator.registrar('Agente de Nutrição de Leads', agenteNutricaoLeads);
  CerebroOrchestrator.registrar('Agente de Lead Scoring', agenteLeadScoring);
  CerebroOrchestrator.registrar('Agente de Proposta Comercial', agentePropostaComercial);
  CerebroOrchestrator.registrar('Agente Copiloto de Vendas', agenteCopilotoVendas);
  CerebroOrchestrator.registrar('Agente de Atividades e Follow-ups Automáticos', agenteAtividadesFollowups);
  CerebroOrchestrator.registrar('Agente de Coaching', agenteCoaching);
  CerebroOrchestrator.registrar('Agente Copiloto de Atendimento', agenteCopilotoAtendimento);
  CerebroOrchestrator.registrar('Agente de Aprovações', agenteAprovacoes);
  
  console.log('✅ Todos os 8 AI Agents registrados no Cerebro');
}

export {
  agenteNutricaoLeads,
  agenteLeadScoring,
  agentePropostaComercial,
  agenteCopilotoVendas,
  agenteAtividadesFollowups,
  agenteCoaching,
  agenteCopilotoAtendimento,
  agenteAprovacoes,
};

export { CerebroOrchestrator } from './base';
export { Agent, ResultadoAgente, AgentContext } from './base';
