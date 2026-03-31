import { Router } from 'express';
import prisma from '../lib/prisma';
import { agenteProspector } from '../agents/stages/01-prospector';
import { agenteQualificador } from '../agents/stages/02-qualificador';
import { agenteAbordador } from '../agents/stages/03-abordador';
import { agentePropositor } from '../agents/stages/04-propositor';
import { agenteNegociador } from '../agents/stages/05-negociador';
import { agenteCloser } from '../agents/stages/06-closer';
import { agenteNutricionista } from '../agents/stages/07-nutricionista';
import { cerebro } from '../agents/base';

export const agentesRouter = Router();

cerebro.registrar('Prospector', agenteProspector);
cerebro.registrar('Qualificador', agenteQualificador);
cerebro.registrar('Abordador', agenteAbordador);
cerebro.registrar('Propositor', agentePropositor);
cerebro.registrar('Negociador', agenteNegociador);
cerebro.registrar('Closer', agenteCloser);
cerebro.registrar('Nutricionista', agenteNutricionista);

agentesRouter.get('/', async (req, res) => {
  const logs = await prisma.logAgente.findMany({
    take: 20,
    orderBy: { createdAt: 'desc' }
  });

  const agentesAtivos = cerebro.getAgentes();
  const etapas = cerebro.getEtapas();

  res.json({
    cerebro: {
      status: 'online',
      agentes: agentesAtivos,
      etapas,
      etapasProcessadas: etapas.length
    },
    logsRecentes: logs
  });
});

agentesRouter.get('/:nome/status', async (req, res) => {
  const { nome } = req.params;
  
  const agente = cerebro['agentes'].get(nome);
  if (!agente) {
    return res.status(404).json({ error: 'Agente não encontrado' });
  }

  res.json({ 
    agente: nome,
    etapa: (agente as any).etapa,
    status: 'online' 
  });
});

agentesRouter.post('/:nome/executar', async (req, res) => {
  const { nome } = req.params;
  const { leadId } = req.body;

  const agente = cerebro['agentes'].get(nome);
  if (!agente) {
    return res.status(404).json({ error: 'Agente não encontrado' });
  }

  try {
    if (leadId) {
      await cerebro.orquestrar(leadId);
    } else {
      await agente.executar();
    }
    res.json({ success: true, agente: nome });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

agentesRouter.get('/cerebro/status', async (req, res) => {
  res.json({
    orquestrador: 'CÉREBRO',
    agentes: cerebro.getAgentes(),
    etapas: cerebro.getEtapas(),
    status: 'ativo'
  });
});

agentesRouter.post('/cerebro/executar', async (req, res) => {
  const { leadId } = req.body;

  try {
    if (leadId) {
      await cerebro.orquestrar(leadId);
    } else {
      await cerebro.rodarTodos();
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

agentesRouter.post('/delegar/:leadId', async (req, res) => {
  const { leadId } = req.params;
  const { etapa } = req.body;

  if (!etapa) {
    return res.status(400).json({ error: 'Etapa é obrigatória' });
  }

  try {
    await cerebro.delegar(leadId, etapa);
    res.json({ success: true, leadId, para: etapa });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});