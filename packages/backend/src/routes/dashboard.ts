import { Router } from 'express';
import prisma from '../lib/prisma';

export const dashboardRouter = Router();

dashboardRouter.get('/resumo', async (req, res) => {
  const [totalLeads, porStatus, porTemperatura, leadsHoje, tarefasPendentes] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.groupBy({ by: ['status'], _count: true }),
    prisma.lead.groupBy({ by: ['temperatura'], _count: true }),
    prisma.lead.count({
      where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } }
    }),
    prisma.tarefa.count({ where: { status: 'pendente' } })
  ]);

  res.json({
    totalLeads,
    leadsHoje,
    tarefasPendentes,
    porStatus,
    porTemperatura
  });
});

dashboardRouter.get('/metricas', async (req, res) => {
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const inicioSemana = new Date(hoje.setDate(hoje.getDate() - hoje.getDay()));

  const [leadsMes, leadsSemana, interacoesDia, conversoes] = await Promise.all([
    prisma.lead.count({ where: { createdAt: { gte: inicioMes } } }),
    prisma.lead.count({ where: { createdAt: { gte: inicioSemana } } }),
    prisma.interacao.count({
      where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } }
    }),
    prisma.lead.count({ where: { status: 'CLIENTE' } })
  ]);

  res.json({
    leadsMes,
    leadsSemana,
    interacoesDia,
    conversoes
  });
});

dashboardRouter.get('/timeline', async (req, res) => {
  const { days = '7' } = req.query;
  const inicio = new Date();
  inicio.setDate(inicio.getDate() - parseInt(days as string));

  const interacoes = await prisma.interacao.findMany({
    where: { createdAt: { gte: inicio } },
    include: { lead: { select: { id: true, nome: true, empresa: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  res.json(interacoes);
});

dashboardRouter.get('/agentes/atividade', async (req, res) => {
  const logs = await prisma.logAgente.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  res.json(logs);
});

dashboardRouter.get('/canais', async (req, res) => {
  const porCanal = await prisma.interacao.groupBy({
    by: ['canal'],
    _count: true
  });

  res.json(porCanal);
});