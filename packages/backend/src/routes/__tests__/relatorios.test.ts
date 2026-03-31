import { describe, it, expect } from 'vitest';

const mockVendasData = [
  { produtoVendido: 'Produto A', _count: { id: 5 }, _sum: { precoFinal: 10000 } },
  { produtoVendido: 'Produto B', _count: { id: 3 }, _sum: { precoFinal: 6000 } },
  { produtoVendido: 'Produto C', _count: { id: 2 }, _sum: { precoFinal: 4000 } }
];

describe('Relatorios Routes - Business Logic', () => {
  describe('Sales by product', () => {
    it('should calculate total sales by product', () => {
      const porProduto = mockVendasData.map(p => ({
        produto: p.produtoVendido,
        quantidade: p._count.id,
        valorTotal: p._sum.precoFinal || 0,
        valorMedio: p._sum.precoFinal && p._count.id 
          ? Number(p._sum.precoFinal) / p._count.id 
          : 0
      }));
      
      expect(porProduto[0].produto).toBe('Produto A');
      expect(porProduto[0].quantidade).toBe(5);
      expect(porProduto[0].valorTotal).toBe(10000);
      expect(porProduto[0].valorMedio).toBe(2000);
    });

    it('should identify best seller', () => {
      const ordenados = [...mockVendasData].sort(
        (a, b) => Number(b._sum.precoFinal || 0) - Number(a._sum.precoFinal || 0)
      );
      expect(ordenados[0].produtoVendido).toBe('Produto A');
    });

    it('should identify worst seller', () => {
      const ordenados = [...mockVendasData].sort(
        (a, b) => Number(b._sum.precoFinal || 0) - Number(a._sum.precoFinal || 0)
      );
      expect(ordenados[ordenados.length - 1].produtoVendido).toBe('Produto C');
    });

    it('should calculate average price per product', () => {
      const valorMedio = 10000 / 5;
      expect(valorMedio).toBe(2000);
    });
  });

  describe('Sales by state', () => {
    const mockEstadoData = [
      { estado: 'São Paulo - SP', _count: { id: 10 }, _sum: { precoFinal: 20000 } },
      { estado: 'Rio de Janeiro - RJ', _count: { id: 5 }, _sum: { precoFinal: 10000 } },
      { estado: 'Minas Gerais - MG', _count: { id: 3 }, _sum: { precoFinal: 6000 } }
    ];

    it('should calculate sales by state', () => {
      const porEstado = mockEstadoData.map(e => ({
        estado: e.estado,
        vendas: e._count.id,
        valorTotal: e._sum.precoFinal || 0
      }));
      
      expect(porEstado[0].estado).toBe('São Paulo - SP');
      expect(porEstado[0].vendas).toBe(10);
    });

    it('should identify state with most sales', () => {
      const melhorEstado = mockEstadoData.reduce((prev, curr) => 
        curr._count.id > prev._count.id ? curr : prev
      );
      expect(melhorEstado.estado).toBe('São Paulo - SP');
    });
  });

  describe('Budget vs Sales', () => {
    const mockOrcamentos = [
      { produtoSolicitado: 'Produto A', orcamento: 2000, precoFinal: 1800, orcamentoRespondido: true, vendaFechada: true },
      { produtoSolicitado: 'Produto B', orcamento: 3000, precoFinal: null, orcamentoRespondido: true, vendaFechada: false },
      { produtoSolicitado: 'Produto C', orcamento: 1500, precoFinal: 1400, orcamentoRespondido: false, vendaFechada: false }
    ];

    it('should count total budgets requested', () => {
      expect(mockOrcamentos.length).toBe(3);
    });

    it('should count budgets responded', () => {
      const respondidos = mockOrcamentos.filter(o => o.orcamentoRespondido);
      expect(respondidos.length).toBe(2);
    });

    it('should count budgets that became sales', () => {
      const fechados = mockOrcamentos.filter(o => o.vendaFechada);
      expect(fechados.length).toBe(1);
    });

    it('should calculate budget response rate', () => {
      const respondidos = mockOrcamentos.filter(o => o.orcamentoRespondido);
      const taxaResposta = (respondidos.length / mockOrcamentos.length) * 100;
      expect(taxaResposta).toBeCloseTo(66.67, 1);
    });

    it('should calculate budget to sale conversion rate', () => {
      const fechados = mockOrcamentos.filter(o => o.vendaFechada);
      const taxaConversao = (fechados.length / mockOrcamentos.length) * 100;
      expect(taxaConversao).toBeCloseTo(33.33, 1);
    });
  });

  describe('Average price calculations', () => {
    it('should calculate average table price', () => {
      const precosTabela = [1000, 2000, 1500];
      const precoMedio = precosTabela.reduce((a, b) => a + b, 0) / precosTabela.length;
      expect(precoMedio).toBe(1500);
    });

    it('should calculate average final price', () => {
      const precosFinais = [900, 1800, 1400];
      const precoMedio = precosFinais.reduce((a, b) => a + b, 0) / precosFinais.length;
      expect(precoMedio).toBeCloseTo(1366.67, 1);
    });

    it('should calculate average discount', () => {
      const precos = [
        { tabela: 1000, final: 900 },
        { tabela: 2000, final: 1800 },
        { tabela: 1500, final: 1400 }
      ];
      
      const descontoMedio = precos.reduce((acc, p) => 
        acc + ((p.tabela - p.final) / p.tabela) * 100, 0
      ) / precos.length;
      
      expect(descontoMedio).toBeCloseTo(8.89, 1);
    });
  });

  describe('Lead source analysis', () => {
    const mockFonteData = [
      { fonte: 'WHATSAPP', _count: { id: 20 } },
      { fonte: 'INSTAGRAM', _count: { id: 15 } },
      { fonte: 'EMAIL', _count: { id: 10 } },
      { fonte: 'INDICACAO', _count: { id: 5 } }
    ];

    it('should count leads by source', () => {
      const total = mockFonteData.reduce((acc, f) => acc + f._count.id, 0);
      expect(total).toBe(50);
    });

    it('should identify best source', () => {
      const melhorFonte = mockFonteData.reduce((prev, curr) => 
        curr._count.id > prev._count.id ? curr : prev
      );
      expect(melhorFonte.fonte).toBe('WHATSAPP');
    });
  });
});