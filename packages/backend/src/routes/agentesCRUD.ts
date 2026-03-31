import { Router } from 'express';
import prisma from '../lib/prisma';

export const agentesCRUDRouter = Router();

agentesCRUDRouter.get('/', async (req, res) => {
  const { department, team, ativo } = req.query;
  
  const where: any = {};
  if (department) where.departamento = department;
  if (team) where.team = team;
  if (ativo !== undefined) where.ativo = ativo === 'true';

  const agentes = await prisma.agente.findMany({
    where,
    orderBy: { nome: 'asc' },
    include: {
      _count: { select: { leads: true, tarefas: true } }
    }
  });

  res.json(agentes);
});

agentesCRUDRouter.get('/:id', async (req, res) => {
  const agente = await prisma.agente.findUnique({
    where: { id: req.params.id },
    include: {
      leads: { take: 10, orderBy: { createdAt: 'desc' } },
      tarefas: { take: 10, orderBy: { createdAt: 'desc' } },
      _count: { select: { leads: true, tarefas: true, logs: true } }
    }
  });
  
  if (!agente) return res.status(404).json({ error: 'Agente não encontrado' });
  res.json(agente);
});

agentesCRUDRouter.post('/', async (req, res) => {
  const { 
    nome, 
    email, 
    telefone, 
    avatar, 
    team, 
    departamento, 
    tipo,
    cor,
    emoji,
    reportaPara,
    eGerente,
    automacaoAtivada,
    maxLeadsDia,
    iaAtivada,
    promptPersonalizado,
    modelollm
  } = req.body;

  const agente = await prisma.agente.create({
    data: {
      nome,
      email,
      telefone,
      avatar,
      team: team || 'Geral',
      departamento: departamento || 'VENDAS',
      tipo: tipo || 'SDR',
      cor: cor || '#6366F1',
      emoji: emoji || '🤖',
      reportaPara,
      eGerente: eGerente || false,
      automacaoAtivada: automacaoAtivada ?? true,
      maxLeadsDia: maxLeadsDia || 20,
      iaAtivada: iaAtivada ?? true,
      promptPersonalizado,
      modelollm: modelollm || 'claude'
    }
  });

  res.status(201).json(agente);
});

agentesCRUDRouter.patch('/:id', async (req, res) => {
  const { 
    nome, 
    email, 
    telefone, 
    avatar, 
    team, 
    departamento, 
    tipo,
    cor,
    emoji,
    ativo,
    reportaPara,
    eGerente,
    automacaoAtivada,
    maxLeadsDia,
    horarioTrabalho,
    iaAtivada,
    promptPersonalizado,
    modelollm,
    leadsAtendidos,
    vendasFechadas,
    taxaConversao
  } = req.body;

  const agente = await prisma.agente.update({
    where: { id: req.params.id },
    data: {
      ...(nome && { nome }),
      ...(email && { email }),
      ...(telefone && { telefone }),
      ...(avatar && { avatar }),
      ...(team && { team }),
      ...(departamento && { departamento }),
      ...(tipo && { tipo }),
      ...(cor && { cor }),
      ...(emoji && { emoji }),
      ...(ativo !== undefined && { ativo }),
      ...(reportaPara !== undefined && { reportaPara }),
      ...(eGerente !== undefined && { eGerente }),
      ...(automacaoAtivada !== undefined && { automacaoAtivada }),
      ...(maxLeadsDia && { maxLeadsDia }),
      ...(horarioTrabalho && { horarioTrabalho }),
      ...(iaAtivada !== undefined && { iaAtivada }),
      ...(promptPersonalizado && { promptPersonalizado }),
      ...(modelollm && { modelollm }),
      ...(leadsAtendidos !== undefined && { leadsAtendidos }),
      ...(vendasFechadas !== undefined && { vendasFechadas }),
      ...(taxaConversao !== undefined && { taxaConversao })
    }
  });

  res.json(agente);
});

agentesCRUDRouter.delete('/:id', async (req, res) => {
  await prisma.agente.update({
    where: { id: req.params.id },
    data: { ativo: false }
  });
  
  res.status(204).send();
});

agentesCRUDRouter.get('/times/lista', async (req, res) => {
  const times = await prisma.agente.groupBy({
    by: ['team', 'departamento'],
    _count: { id: true }
  });
  
  const timesAgrupados = times.reduce((acc, t) => {
    const dept = t.departamento;
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push({ team: t.team, quantidade: t._count.id });
    return acc;
  }, {});
  
  res.json(timesAgrupados);
});

agentesCRUDRouter.get('/:id/performance', async (req, res) => {
  const { periodo = '30' } = req.query;
  const dias = parseInt(periodo as string);
  const inicio = new Date();
  inicio.setDate(inicio.getDate() - dias);

  const agente = await prisma.agente.findUnique({
    where: { id: req.params.id },
    include: {
      leads: {
        where: { createdAt: { gte: inicio } }
      }
    }
  });

  if (!agente) return res.status(404).json({ error: 'Agente não encontrado' });

  const leadsAtendidos = agente.leads.length;
  const vendasFechadas = agente.leads.filter(l => l.vendaFechada).length;
  const taxaConversao = leadsAtendidos > 0 ? (vendasFechadas / leadsAtendidos) * 100 : 0;

  res.json({
    agente: agente.nome,
    periodo: `${dias} dias`,
    leadsAtendidos,
    vendasFechadas,
    taxaConversao: taxaConversao.toFixed(2),
    leads: agente.leads.length
  });
});