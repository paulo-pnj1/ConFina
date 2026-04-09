// ── Score ─────────────────────────────────────────────────────────────────────
export const SCORE_THRESHOLDS = {
  TRUSTED: 75,
  MEDIUM: 45,
  HIGH: 20,
} as const

export const RISK_LABELS = {
  TRUSTED: 'Confiável',
  MEDIUM: 'Médio risco',
  HIGH: 'Alto risco',
  DEFAULTED: 'Incumprimento',
} as const

// ── Debt status ───────────────────────────────────────────────────────────────
export const DEBT_STATUS_LABELS = {
  PENDING: 'A pagar',
  PAID: 'Pago',
  OVERDUE: 'Em atraso',
  DEFAULTED: 'Incumprimento',
} as const

// ── Payment methods ───────────────────────────────────────────────────────────
export const PAYMENT_METHOD_LABELS = {
  cash: 'Numerário',
  mobile_money: 'Mobile Money',
  bank_transfer: 'Transferência bancária',
} as const

// ── Insurance ─────────────────────────────────────────────────────────────────
export const INSURANCE_LABELS = {
  BASIC: 'Básico (30%)',
  INTERMEDIATE: 'Intermédio (60%)',
  PREMIUM: 'Premium (100%)',
} as const

// ── Store types ───────────────────────────────────────────────────────────────
export const STORE_TYPES = [
  { value: 'mercearia', label: 'Mercearia / Mini-mercado', icon: '🛒' },
  { value: 'restaurante', label: 'Restaurante / Cantina', icon: '🍽️' },
  { value: 'roupa', label: 'Loja de roupa', icon: '👗' },
  { value: 'farmacia', label: 'Farmácia / Saúde', icon: '💊' },
  { value: 'oficina', label: 'Oficina / Serviços', icon: '🔧' },
  { value: 'eletronicos', label: 'Electrónica / Informática', icon: '💻' },
  { value: 'beleza', label: 'Beleza / Cabeleireiro', icon: '💄' },
  { value: 'outro', label: 'Outro tipo de loja', icon: '🏪' },
] as const

// ── Angolan cities ────────────────────────────────────────────────────────────
export const ANGOLA_CITIES = [
  'Luanda', 'Benguela', 'Huambo', 'Lubango', 'Malanje',
  'Namibe', 'Kuito', 'Uíge', 'Cabinda', 'Saurimo', 'Outra',
] as const

// ── Pagination ────────────────────────────────────────────────────────────────
export const PAGE_SIZES = [10, 20, 50, 100] as const
export const DEFAULT_PAGE_SIZE = 20

// ── Query keys ────────────────────────────────────────────────────────────────
export const QK = {
  customers: 'customers',
  debts: 'debts',
  payments: 'payments',
  score: 'score',
  store: 'store',
  insurance: 'insurance',
  loans: 'loans',
  kixikila: 'kixikila',
} as const
