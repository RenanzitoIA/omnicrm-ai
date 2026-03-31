import { Router } from 'express';
import prisma from '../lib/prisma';

export const conversationsRouter = Router();

conversationsRouter.get('/', async (req, res) => {
  const { canal, status, leadId } = req.query;
  
  const where: any = {};
  if (canal) where.canal = canal;
  if (status) where.status = status;
  if (leadId) where.leadId = leadId;

  const conversations = await prisma.conversation.findMany({
    where,
    include: { 
      lead: true,
      mensagens: { orderBy: { createdAt: 'desc' }, take: 1 }
    },
    orderBy: { updatedAt: 'desc' }
  });

  res.json(conversations);
});

conversationsRouter.get('/:id', async (req, res) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: req.params.id },
    include: { 
      lead: true,
      mensagens: { orderBy: { createdAt: 'asc' } }
    }
  });
  
  if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada' });
  res.json(conversation);
});

conversationsRouter.post('/', async (req, res) => {
  const { leadId, canal, canalId } = req.body;
  
  const conversation = await prisma.conversation.create({
    data: {
      leadId,
      canal,
      canalId,
      status: 'ativa'
    }
  });

  res.status(201).json(conversation);
});

conversationsRouter.post('/:id/mensagens', async (req, res) => {
  const { tipo, conteudo, direcao, agente, canal } = req.body;
  
  const mensagem = await prisma.message.create({
    data: {
      conversationId: req.params.id,
      tipo: tipo || 'texto',
      conteudo,
      direcao,
      agente,
      canal
    }
  });

  await prisma.conversation.update({
    where: { id: req.params.id },
    data: { ultimoAgente: agente || 'sistema', updatedAt: new Date() }
  });

  res.status(201).json(mensagem);
});

conversationsRouter.patch('/:id', async (req, res) => {
  const { status, ultimoAgente, metadata } = req.body;
  
  const conversation = await prisma.conversation.update({
    where: { id: req.params.id },
    data: { status, ultimoAgente, metadata }
  });

  res.json(conversation);
});

conversationsRouter.delete('/:id', async (req, res) => {
  await prisma.conversation.delete({ where: { id: req.params.id } });
  res.status(204).send();
});