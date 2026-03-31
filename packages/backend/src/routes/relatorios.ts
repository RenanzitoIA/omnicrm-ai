import { Router } from 'express';
import prisma from '../lib/prisma';

export const relatoriosRouter = Router();

relatoriosRouter.get('/vendas/resumo', async (req, res) => {
  const { inicio, fim } = req.query;

  const whereClause: any = {
    createdAt: {}
  };

  if (inicio) whereClause.createdAt.gte = new Date(inicio as string);
  if (fim) whereClause.createdAt.lte = new Date(fim as string);

  const leads = await prisma.lead.findMany({
    where: whereClause,
    select: {
      estado: true,
      produtoVendido: true,
      produtoSolicitado: true,
      precoTabela: true,
      precoDesconto: true,
      precoFinal: true,
      fonteOriginal: true,
      melhorHorario: true,
      vendaFechada: true,
      pediuOrcamento: true,
      orcamentoEnviado: true,
      dataFechamento: true
    }
  });

  const totalLeads = leads.length;
  const totalVendas = leads.filter(l => l.vendaFechada).length;
  const pediuOrcamento = leads.filter(l => l.pediuOrcamento).length;
  const taxaConversao = totalLeads > 0 ? (totalVendas / totalLeads) * 100 : 0;

  const porEstado: Record<string, { leads: number; vendas: number; valor: number }> = {};
  const porProduto: Record<string, { solicitados: number; vendidos: number; valor: number }> = {};
  const porFonte: Record<string, { leads: number; vendas: number }> = {};
  const horarios = { Manhã: 0, Tarde: 0, Noite: 0 };

  let precoTotalTabela = 0;
  let precoTotalVenda = 0;
  let precoTotalDesconto = 0;
  let countTabela = 0;
  let countVenda = 0;

  for (const lead of leads) {
    if (lead.estado) {
      if (!porEstado[lead.estado]) porEstado[lead.estado] = { leads: 0, vendas: 0, valor: 0 };
      porEstado[lead.estado].leads++;
      if (lead.vendaFechada) {
        porEstado[lead.estado].vendas++;
        porEstado[lead.estado].valor += Number(lead.precoFinal || 0);
      }
    }

    if (lead.produtoSolicitado) {
      if (!porProduto[lead.produtoSolicitado]) porProduto[lead.produtoSolicitado] = { solicitados: 0, vendidos: 0, valor: 0 };
      porProduto[lead.produtoSolicitado].solicitados++;
    }
    if (lead.produtoVendido) {
      if (!porProduto[lead.produtoVendido]) porProduto[lead.produtoVendido] = { solicitados: 0, vendidos: 0, valor: 0 };
      porProduto[lead.produtoVendido].vendidos++;
      porProduto[lead.produtoVendido].valor += Number(lead.precoFinal || 0);
    }

    if (lead.fonteOriginal) {
      if (!porFonte[lead.fonteOriginal]) porFonte[lead.fonteOriginal] = { leads: 0, vendas: 0 };
      porFonte[lead.fonteOriginal].leads++;
      if (lead.vendaFechada) porFonte[lead.fonteOriginal].vendas++;
    }

    if (lead.melhorHorario) {
      if (horarios[lead.melhorHorario as keyof typeof horarios] !== undefined) {
        horarios[lead.melhorHorario as keyof typeof horarios]++;
      }
    }

    if (lead.precoTabela) {
      precoTotalTabela += Number(lead.precoTabela);
      countTabela++;
    }
    if (lead.precoFinal) {
      precoTotalVenda += Number(lead.precoFinal);
      countVenda++;
    }
    if (lead.precoDesconto) {
      precoTotalDesconto += Number(lead.precoDesconto);
    }
  }

  const produtoMaisVendido = Object.entries(porProduto)
    .sort((a, b) => b[1].vendidos - a[1].vendidos)[0]?.[0] || null;
  const produtoMenosVendido = Object.entries(porProduto)
    .sort((a, b) => a[1].vendidos - b[1].vendidos)[0]?.[0] || null;

  const melhorHorario = Object.entries(horarios).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  const melhorFonte = Object.entries(porFonte)
    .sort((a, b) => (b[1].vendas / b[1].leads) - (a[1].vendas / a[1].leads))[0]?.[0] || null;

  res.json({
    periodo: { inicio, fim },
    metricasGerais: {
      totalLeads,
      totalVendas,
      pediuOrcamento,
      taxaConversao: taxaConversao.toFixed(2) + '%'
    },
    porEstado,
    porProduto,
    produtoMaisVendido,
    produtoMenosVendido,
    precos: {
      precoMedioTabela: countTabela > 0 ? (precoTotalTabela / countTabela).toFixed(2) : 0,
      precoMedioVenda: countVenda > 0 ? (precoTotalVenda / countVenda).toFixed(2) : 0,
      descontoMedio: countTabela > 0 ? ((precoTotalDesconto / countTabela) * 100).toFixed(2) + '%' : '0%'
    },
    porFonte,
    melhorFonte,
    melhorHorario,
    horarios
  });
});

relatoriosRouter.get('/vendas/produtos', async (req, res) => {
  const produtos = await prisma.lead.groupBy({
    by: ['produtoVendido'],
    where: { vendaFechada: true },
    _count: { id: true },
    _sum: { precoFinal: true }
  });

  const ordenados = produtos
    .filter(p => p.produtoVendido)
    .sort((a, b) => Number(b._sum.precoFinal || 0) - Number(a._sum.precoFinal || 0));

  res.json(ordenados.map(p => ({
    produto: p.produtoVendido,
    quantidade: p._count.id,
    valorTotal: p._sum.precoFinal || 0,
    valorMedio: p._sum.precoFinal && p._count.id 
      ? (Number(p._sum.precoFinal) / p._count.id).toFixed(2) 
      : 0
  })));
});

relatoriosRouter.get('/vendas/estados', async (req, res) => {
  const estados = await prisma.lead.groupBy({
    by: ['estado'],
    _count: { id: true },
    where: { vendaFechada: true },
    _sum: { precoFinal: true }
  });

  res.json(estados.map(e => ({
    estado: e.estado || 'Não identificado',
    vendas: e._count.id,
    valorTotal: e._sum.precoFinal || 0
  })).sort((a, b) => b.vendas - a.vendas));
});

relatoriosRouter.get('/vendas/fontes', async (req, res) => {
  const fontes = await prisma.lead.groupBy({
    by: ['fonteOriginal'],
    _count: { id: true },
    where: { vendaFechada: true }
  });

  const totalVendas = await prisma.lead.count({ where: { vendaFechada: true } });

  res.json(fontes.map(f => ({
    fonte: f.fonteOriginal || 'Não identificado',
    vendas: f._count.id,
    percentual: ((f._count.id / totalVendas) * 100).toFixed(2) + '%'
  })));
});

relatoriosRouter.get('/vendas/orcamentos', async (req, res) => {
  const orcamentos = await prisma.lead.findMany({
    where: { pediuOrcamento: true },
    select: {
      produtoSolicitado: true,
      orcamento: true,
      precoTabela: true,
      precoFinal: true,
      orcamentoRespondido: true,
      vendaFechada: true
    }
  });

  const respondidos = orcamentos.filter(o => o.orcamentoRespondido);
  const fechados = orcamentos.filter(o => o.vendaFechada);

  res.json({
    total: orcamentos.length,
    respondidos: respondidos.length,
    fechados: fechados.length,
    taxaResposta: ((respondidos.length / orcamentos.length) * 100).toFixed(2) + '%',
    taxaFechamento: ((fechados.length / orcamentos.length) * 100).toFixed(2) + '%',
    orcamentos: orcamentos
  });
});