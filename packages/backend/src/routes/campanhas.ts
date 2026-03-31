import { Router } from 'express';
import prisma from '../lib/prisma';

export const campanhasRouter = Router();

campanhasRouter.get('/', async (req, res) => {
  const { status, tipo } = req.query;
  
  const where: any = {};
  if (status) where.status = status;
  if (tipo) where.tipo = tipo;

  const campanhas = await prisma.campanha.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { leads: true, _count: { select: { leads: true } } }
  });

  res.json(campanhas);
});

campanhasRouter.get('/:id', async (req, res) => {
  const campanha = await prisma.campanha.findUnique({
    where: { id: req.params.id },
    include: { leads: { include: { lead: true } } }
  });
  
  if (!campanha) return res.status(404).json({ error: 'Campanha não encontrada' });
  res.json(campanha);
});

campanhasRouter.post('/', async (req, res) => {
  const { nome, descricao, tipo, conteudo, inicio, fim } = req.body;
  
  const campanha = await prisma.campanha.create({
    data: {
      nome,
      descricao,
      tipo,
      status: 'rascunho',
      conteudo,
      inicio: inicio ? new Date(inicio) : null,
      fim: fim ? new Date(fim) : null
    }
  });

  res.status(201).json(campanha);
});

campanhasRouter.patch('/:id', async (req, res) => {
  const { nome, descricao, tipo, status, conteudo, inicio, fim } = req.body;
  
  const campanha = await prisma.campanha.update({
    where: { id: req.params.id },
    data: {
      nome,
      descricao,
      tipo,
      status,
      conteudo,
      inicio: inicio ? new Date(inicio) : undefined,
      fim: fim ? new Date(fim) : undefined
    }
  });

  res.json(campanha);
});

campanhasRouter.post('/:id/ativar', async (req, res) => {
  const campanha = await prisma.campanha.update({
    where: { id: req.params.id },
    data: { status: 'ativa', inicio: new Date() }
  });

  res.json(campanha);
});

campanhasRouter.post('/:id/pausar', async (req, res) => {
  const campanha = await prisma.campanha.update({
    where: { id: req.params.id },
    data: { status: 'pausada' }
  });

  res.json(campanha);
});

campanhasRouter.post('/:id/leads', async (req, res) => {
  const { leadIds } = req.body;
  
  const campaignLeads = await prisma.campaignLead.createMany({
    data: leadIds.map((leadId: string) => ({
      campanhaId: req.params.id,
      leadId
    }))
  });

  res.json(campaignLeads);
});

campanhasRouter.delete('/:id', async (req, res) => {
  await prisma.campanha.delete({ where: { id: req.params.id } });
  res.status(204).send();
});