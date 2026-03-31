import { Router } from 'express';
import prisma from '../lib/prisma';

export const tarefasRouter = Router();

tarefasRouter.get('/', async (req, res) => {
  const { status, prioridade, agente, leadId } = req.query;
  
  const where: any = {};
  if (status) where.status = status;
  if (prioridade) where.prioridade = prioridade;
  if (agente) where.agente = agente;
  if (leadId) where.leadId = leadId;

  const tarefas = await prisma.tarefa.findMany({
    where,
    include: { lead: true },
    orderBy: [{ prioridade: 'desc' }, { createdAt: 'desc' }]
  });

  res.json(tarefas);
});

tarefasRouter.get('/:id', async (req, res) => {
  const tarefa = await prisma.tarefa.findUnique({
    where: { id: req.params.id },
    include: { lead: true }
  });
  
  if (!tarefa) return res.status(404).json({ error: 'Tarefa não encontrada' });
  res.json(tarefa);
});

tarefasRouter.post('/', async (req, res) => {
  const { leadId, tipo, descricao, prioridade, agendadaPara, agenteId } = req.body;
  
  const tarefa = await prisma.tarefa.create({
    data: {
      leadId,
      tipo,
      descricao,
      prioridade: prioridade || 'media',
      agendadaPara: agendadaPara ? new Date(agendadaPara) : null,
      agenteId
    }
  });

  res.status(201).json(tarefa);
});

tarefasRouter.patch('/:id', async (req, res) => {
  const { tipo, descricao, status, prioridade, agendadaPara } = req.body;
  
  const tarefa = await prisma.tarefa.update({
    where: { id: req.params.id },
    data: {
      tipo,
      descricao,
      status,
      prioridade,
      agendadaPara: agendadaPara ? new Date(agendadaPara) : undefined,
      concluidaEm: status === 'concluida' ? new Date() : undefined
    }
  });

  res.json(tarefa);
});

tarefasRouter.delete('/:id', async (req, res) => {
  await prisma.tarefa.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

tarefasRouter.post('/:id/complete', async (req, res) => {
  const tarefa = await prisma.tarefa.update({
    where: { id: req.params.id },
    data: { status: 'concluida', concluidaEm: new Date() }
  });

  res.json(tarefa);
});