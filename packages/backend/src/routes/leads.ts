import { Router } from 'express';
import prisma from '../lib/prisma';

export const leadsRouter = Router();

leadsRouter.get('/', async (req, res) => {
  const { status, temperatura, search, page = '1', limit = '20' } = req.query;
  
  const where: any = {};
  if (status) where.status = status;
  if (temperatura) where.temperatura = temperatura;
  if (search) {
    where.OR = [
      { nome: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } },
      { empresa: { contains: search as string, mode: 'insensitive' } }
    ];
  }

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  
  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
      include: {
        tarefas: { where: { status: 'pendente' }, take: 1 },
        _count: { select: { interacoes: true } }
      }
    }),
    prisma.lead.count({ where })
  ]);

  res.json({ leads, total, page: parseInt(page as string), limit: parseInt(limit as string) });
});

leadsRouter.get('/:id', async (req, res) => {
  const lead = await prisma.lead.findUnique({
    where: { id: req.params.id },
    include: {
      interacoes: { orderBy: { createdAt: 'desc' }, take: 50 },
      tarefas: { orderBy: { createdAt: 'desc' } },
      _count: { select: { interacoes: true, tarefas: true } }
    }
  });
  
  if (!lead) return res.status(404).json({ error: 'Lead não encontrado' });
  res.json(lead);
});

leadsRouter.post('/', async (req, res) => {
  const { nome, email, telefone, empresa, cargo, fonte, tags } = req.body;
  
  const lead = await prisma.lead.create({
    data: {
      nome,
      email,
      telefone,
      empresa,
      cargo,
      fonte: fonte || 'MANUAL',
      temperatura: 'FRIO',
      score: 0,
      status: 'NOVO'
    }
  });

  res.status(201).json(lead);
});

leadsRouter.patch('/:id', async (req, res) => {
  const { nome, email, telefone, empresa, cargo, temperatura, score, status } = req.body;
  
  const lead = await prisma.lead.update({
    where: { id: req.params.id },
    data: {
      nome,
      email,
      telefone,
      empresa,
      cargo,
      temperatura,
      score,
      status
    }
  });

  res.json(lead);
});

leadsRouter.delete('/:id', async (req, res) => {
  await prisma.lead.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

leadsRouter.post('/:id/interacoes', async (req, res) => {
  const { canal, tipo, mensagem, agente } = req.body;
  
  const interacao = await prisma.interacao.create({
    data: {
      leadId: req.params.id,
      canal,
      tipo,
      mensagem,
      agente: agente || 'sistema'
    }
  });

  res.status(201).json(interacao);
});

leadsRouter.get('/:id/enriquecer', async (req, res) => {
  res.json({ message: 'Rota de enriquecimento acionada - será processada pelo agente' });
});