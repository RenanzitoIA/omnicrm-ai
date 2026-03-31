import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CerebroOrchestrator } from '../base';

vi.mock('../../lib/prisma', () => ({
  default: {
    lead: {
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn()
    },
    logAgente: {
      create: vi.fn()
    },
    interacao: {
      create: vi.fn()
    }
  }
}));

describe('Cerebro Orchestrator', () => {
  let cerebro: CerebroOrchestrator;

  beforeEach(() => {
    cerebro = new CerebroOrchestrator();
  });

  describe('registrar', () => {
    it('should register an agent', () => {
      const mockAgent = {
        nome: 'TestAgent',
        cor: '#FF0000',
        etapa: 'TEST',
        executar: vi.fn().mockResolvedValue({ sucesso: true, mensagem: 'test' }),
        log: vi.fn(),
        criarInteracao: vi.fn()
      };

      cerebro.registrar('TestAgent', mockAgent as any);
      
      const agentes = cerebro.getAgentes();
      expect(agentes).toContain('TestAgent');
    });
  });

  describe('getAgentes', () => {
    it('should return list of registered agents', () => {
      const mockAgent = {
        nome: 'TestAgent',
        cor: '#FF0000',
        etapa: 'TEST',
        executar: vi.fn(),
        log: vi.fn(),
        criarInteracao: vi.fn()
      };

      cerebro.registrar('Agent1', mockAgent as any);
      cerebro.registrar('Agent2', mockAgent as any);

      const agentes = cerebro.getAgentes();
      expect(agentes).toHaveLength(2);
      expect(agentes).toContain('Agent1');
      expect(agentes).toContain('Agent2');
    });
  });

  describe('getEtapas', () => {
    it('should return list of stages', () => {
      const etapas = cerebro.getEtapas();
      expect(etapas).toContain('LEAD');
      expect(etapas).toContain('INTERESSADO');
      expect(etapas).toContain('NEGOCIACAO');
      expect(etapas).toContain('VENDIDO');
    });
  });
});