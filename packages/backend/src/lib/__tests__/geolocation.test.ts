import { describe, it, expect } from 'vitest';
import { extrairLocalizacao, formatarTelefone } from '../geolocation';

describe('Geolocation Service', () => {
  describe('extrairLocalizacao', () => {
    it('should extract location from Brazilian phone with DDI', () => {
      const result = extrairLocalizacao('+5511999999999');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('55');
      expect(result?.ddd).toBe('11');
      expect(result?.pais).toBe('Brasil');
      expect(result?.idioma).toBe('pt-BR');
      expect(result?.estado).toBe('São Paulo - SP');
    });

    it('should extract location from Brazilian phone without +', () => {
      const result = extrairLocalizacao('5511999999999');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('55');
      expect(result?.ddd).toBe('11');
      expect(result?.pais).toBe('Brasil');
    });

    it('should extract location from US phone', () => {
      const result = extrairLocalizacao('+12025551234');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('1');
      expect(result?.pais).toBe('Estados Unidos');
      expect(result?.idioma).toBe('en-US');
    });

    it('should extract location from Portugal phone', () => {
      const result = extrairLocalizacao('+351912345678');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('351');
      expect(result?.pais).toBe('Portugal');
      expect(result?.idioma).toBe('pt-PT');
    });

    it('should return null for empty phone', () => {
      const result = extrairLocalizacao('');
      expect(result).toBeNull();
    });

    it('should return null for empty phone', () => {
      const result = extrairLocalizacao('');
      expect(result).toBeNull();
    });

    it('should handle very short phone numbers', () => {
      const result = extrairLocalizacao('123');
      expect(result).toBeDefined();
      expect(result?.ddi).toBe('1');
    });

    it('should extract correct state for São Paulo DDDs', () => {
      const result = extrairLocalizacao('+5518999999999');
      expect(result?.estado).toBe('São Paulo - SP');
    });

    it('should extract correct state for Rio de Janeiro DDD', () => {
      const result = extrairLocalizacao('+5521999999999');
      expect(result?.estado).toBe('Rio de Janeiro - RJ');
    });

    it('should extract correct state for Minas Gerais DDD', () => {
      const result = extrairLocalizacao('+5531999999999');
      expect(result?.estado).toBe('Minas Gerais - MG');
    });

    it('should extract correct state for Paraná DDD', () => {
      const result = extrairLocalizacao('+5541999999999');
      expect(result?.estado).toBe('Paraná - PR');
    });

    it('should extract correct state for Rio Grande do Sul DDD', () => {
      const result = extrairLocalizacao('+5551999999999');
      expect(result?.estado).toBe('Rio Grande do Sul - RS');
    });

    it('should extract correct state for Bahia DDD', () => {
      const result = extrairLocalizacao('+5571999999999');
      expect(result?.estado).toBe('Bahia - BA');
    });

    it('should extract correct state for Pernambuco DDD', () => {
      const result = extrairLocalizacao('+5581999999999');
      expect(result?.estado).toBe('Pernambuco - PE');
    });

    it('should extract correct state for Ceará DDD', () => {
      const result = extrairLocalizacao('+5588999999999');
      expect(result?.estado).toBe('Ceará - CE');
    });

    it('should handle phone with only DDD', () => {
      const result = extrairLocalizacao('11999999999');
      expect(result).not.toBeNull();
      expect(result?.ddd).toBe('19');
    });

    it('should handle Argentina phone', () => {
      const result = extrairLocalizacao('+5491155556666');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('54');
      expect(result?.pais).toBe('Argentina');
      expect(result?.idioma).toBe('es-AR');
    });

    it('should handle Spain phone', () => {
      const result = extrairLocalizacao('+34612345678');
      expect(result).not.toBeNull();
      expect(result?.ddi).toBe('34');
      expect(result?.pais).toBe('Espanha');
      expect(result?.idioma).toBe('es-ES');
    });
  });

  describe('formatarTelefone', () => {
    it('should format Brazilian phone with 10 digits', () => {
      const result = formatarTelefone('1133334444', '55');
      expect(result).toBe('(11) 3333-4444');
    });

    it('should format Brazilian phone with 11 digits', () => {
      const result = formatarTelefone('11999994444', '55');
      expect(result).toBe('(11) 99999-4444');
    });

    it('should return numbers for non-Brazilian format', () => {
      const result = formatarTelefone('12025551234', '1');
      expect(result).toBe('12025551234');
    });
  });
});