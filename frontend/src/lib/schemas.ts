import { z } from 'zod'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  phone: z
    .string()
    .min(9, 'Número inválido')
    .max(13, 'Número inválido')
    .regex(/^9[1-9]\d{7}$/, 'Número de telefone angolano inválido (ex: 923456789)'),
  password: z.string().min(6, 'Palavra-passe deve ter pelo menos 6 caracteres'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Nome demasiado curto').max(100),
  phone: z.string().regex(/^9[1-9]\d{7}$/, 'Número angolano inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  storeName: z.string().min(2, 'Nome da loja obrigatório').max(100),
  storeType: z.string().min(1, 'Tipo de negócio obrigatório'),
  neighborhood: z.string().min(2, 'Bairro obrigatório').max(100),
  city: z.string().optional(),
})

// ── Customer ──────────────────────────────────────────────────────────────────
export const createCustomerSchema = z.object({
  fullName: z.string().min(2, 'Nome obrigatório').max(150),
  phone: z.string().regex(/^9[1-9]\d{7}$/, 'Número angolano inválido'),
  neighborhood: z.string().min(1, 'Bairro obrigatório').max(100),
  city: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal('')),
  notes: z.string().max(500).optional(),
})

// ── Debt ──────────────────────────────────────────────────────────────────────
export const createDebtSchema = z.object({
  customerId: z.string().uuid('ID de cliente inválido'),
  amount: z
    .number({ invalid_type_error: 'Valor inválido' })
    .min(1, 'Valor deve ser superior a 0')
    .max(10_000_000, 'Valor demasiado alto'),
  dueDate: z.string().refine((d) => new Date(d) > new Date(), {
    message: 'Data de vencimento deve ser futura',
  }),
  description: z.string().max(255).optional(),
  totalInstallments: z.number().int().min(1).max(24).optional(),
  isInsured: z.boolean().optional(),
})

// ── Payment ───────────────────────────────────────────────────────────────────
export const createPaymentSchema = z.object({
  debtId: z.string().uuid('ID de dívida inválido'),
  amount: z
    .number({ invalid_type_error: 'Valor inválido' })
    .min(1, 'Valor deve ser superior a 0'),
  method: z.enum(['cash', 'mobile_money', 'bank_transfer']).optional(),
  notes: z.string().max(255).optional(),
})

// ── Kixikila ──────────────────────────────────────────────────────────────────
export const createGroupSchema = z.object({
  name: z.string().min(2, 'Nome obrigatório').max(100),
  cycleType: z.enum(['weekly', 'monthly']),
  contributionAmount: z.number().min(100, 'Mínimo 100 Kz'),
  totalCycles: z.number().int().min(2).max(52),
  startDate: z.string(),
  description: z.string().max(255).optional(),
})

// ── Loan ─────────────────────────────────────────────────────────────────────
export const createLoanSchema = z.object({
  customerId: z.string().uuid('ID de cliente inválido'),
  principal: z.number().min(1000, 'Mínimo 1.000 Kz'),
  interestRate: z.number().min(0).max(30, 'Taxa máxima 30%'),
  dueDate: z.string().refine((d) => new Date(d) > new Date(), {
    message: 'Data de vencimento deve ser futura',
  }),
  notes: z.string().max(255).optional(),
})

// ── Store ─────────────────────────────────────────────────────────────────────
export const updateStoreSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  type: z.string().optional(),
  neighborhood: z.string().min(2).max(100).optional(),
  city: z.string().optional(),
  description: z.string().max(500).optional(),
  phone: z.string().regex(/^9[1-9]\d{7}$/).optional().or(z.literal('')),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type CreateCustomerFormData = z.infer<typeof createCustomerSchema>
export type CreateDebtFormData = z.infer<typeof createDebtSchema>
export type CreatePaymentFormData = z.infer<typeof createPaymentSchema>
export type CreateGroupFormData = z.infer<typeof createGroupSchema>
export type CreateLoanFormData = z.infer<typeof createLoanSchema>
export type UpdateStoreFormData = z.infer<typeof updateStoreSchema>
