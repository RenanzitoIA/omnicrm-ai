import { z } from 'zod';

export const createLeadSchema = z.object({
  nome: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  telefone: z.string().min(10, 'Telefone inválido'),
  whatsapp: z.string().optional(),
  empresa: z.string().optional(),
  cargo: z.string().optional(),
  segmento: z.string().optional(),
  fonte: z.enum(['WHATSAPP', 'INSTAGRAM', 'FACEBOOK', 'EMAIL', 'LP_FORMULARIO', 'INDICACAO', 'LIGACAO', 'MANUAL']).default('MANUAL'),
  urlOrigem: z.string().url().optional().or(z.literal('')),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  produto: z.string().optional(),
  observacoes: z.string().optional(),
});

export const updateLeadSchema = createLeadSchema.partial().extend({
  etapaVendas: z.enum(['LEAD', 'INTERESSADO', 'NEGOCIACAO', 'VENDIDO', 'PROSPECCAO', 'QUALIFICACAO', 'ABORDAGEM', 'PROPOSTA', 'NUTRICAO', 'FECHAMENTO']).optional(),
  temperatura: z.enum(['FRIO', 'MORNO', 'QUENTE']).optional(),
  scoreBANT: z.number().min(0).max(150).optional(),
  status: z.enum(['NOVO', 'EM_QUALIFICACAO', 'QUALIFICADO', 'PROPOSTA_ENVIADA', 'EM_NEGOCIACAO', 'CLIENTE', 'PERDIDO', 'INATIVO']).optional(),
  agenteId: z.string().uuid().optional().nullable(),
});

export const leadFiltersSchema = z.object({
  etapa: z.enum(['LEAD', 'INTERESSADO', 'NEGOCIACAO', 'VENDIDO', 'PROSPECCAO', 'QUALIFICACAO', 'ABORDAGEM', 'PROPOSTA', 'NUTRICAO', 'FECHAMENTO']).optional(),
  temperatura: z.enum(['FRIO', 'MORNO', 'QUENTE']).optional(),
  fonte: z.enum(['WHATSAPP', 'INSTAGRAM', 'FACEBOOK', 'EMAIL', 'LP_FORMULARIO', 'INDICACAO', 'LIGACAO', 'MANUAL']).optional(),
  status: z.enum(['NOVO', 'EM_QUALIFICACAO', 'QUALIFICADO', 'PROPOSTA_ENVIADA', 'EM_NEGOCIACAO', 'CLIENTE', 'PERDIDO', 'INATIVO']).optional(),
  agenteId: z.string().uuid().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.enum(['createdAt', 'updatedAt', 'scoreBANT', 'nome']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type LeadFiltersInput = z.infer<typeof leadFiltersSchema>;