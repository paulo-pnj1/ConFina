// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────
export type UserRole = 'OWNER' | 'MANAGER' | 'CASHIER'
export type DebtStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'DEFAULTED'
export type RiskLevel = 'TRUSTED' | 'MEDIUM' | 'HIGH' | 'DEFAULTED'
export type InsuranceType = 'BASIC' | 'INTERMEDIATE' | 'PREMIUM'
export type LoanStatus = 'PENDING' | 'ACTIVE' | 'PAID' | 'DEFAULTED'
export type KixikilaStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

// ─────────────────────────────────────────────
// API RESPONSE WRAPPER
// ─────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  data: T
  timestamp: string
}

export interface PaginatedResponse<T> {
  items: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────
export interface AuthUser {
  id: string
  name: string
  phone: string
  role: UserRole
  store: Store
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export interface LoginPayload {
  phone: string
  password: string
}

export interface RegisterPayload {
  name: string
  phone: string
  password: string
  storeName: string
  storeType: string
  neighborhood: string
  city?: string
}

// ─────────────────────────────────────────────
// STORE
// ─────────────────────────────────────────────
export interface Store {
  id: string
  name: string
  type: string
  neighborhood: string
  city: string
  phone?: string
  logoUrl?: string
  isActive: boolean
  isVerified: boolean
  createdAt: string
}

// ─────────────────────────────────────────────
// CUSTOMER
// ─────────────────────────────────────────────
export interface Customer {
  id: string
  globalId: string
  fullName: string
  phone: string
  neighborhood: string
  city: string
  photoUrl?: string
  notes?: string
  isBlacklisted: boolean
  createdAt: string
  riskScore?: RiskScore
  debts?: Debt[]
}

export interface RiskScore {
  id: string
  score: number
  riskLevel: RiskLevel
  totalDebts: number
  totalPaid: number
  totalOverdue: number
  totalDefaulted: number
  paymentStreak: number
  lastCalculatedAt: string
  scoreHistory?: ScoreHistory[]
}

export interface ScoreHistory {
  id: string
  score: number
  delta: number
  reason: string
  createdAt: string
}

// ─────────────────────────────────────────────
// DEBT
// ─────────────────────────────────────────────
export interface Debt {
  id: string
  amount: number
  remainingAmount: number
  dueDate: string
  status: DebtStatus
  description?: string
  totalInstallments: number
  paidInstallments: number
  isInsured: boolean
  daysOverdue: number
  createdAt: string
  paidAt?: string
  customer?: Pick<Customer, 'id' | 'fullName' | 'phone' | 'neighborhood'>
  payments?: Payment[]
  insurance?: InsurancePolicy
  riskWarning?: string | null
}

export interface CreateDebtPayload {
  customerId: string
  amount: number
  dueDate: string
  description?: string
  totalInstallments?: number
  isInsured?: boolean
}

// ─────────────────────────────────────────────
// PAYMENT
// ─────────────────────────────────────────────
export interface Payment {
  id: string
  amount: number
  method: string
  notes?: string
  createdAt: string
}

export interface CreatePaymentPayload {
  debtId: string
  amount: number
  method?: string
  notes?: string
}

// ─────────────────────────────────────────────
// INSURANCE
// ─────────────────────────────────────────────
export interface InsurancePolicy {
  id: string
  type: InsuranceType
  coveragePercentage: number
  premium: number
  coveredAmount?: number
  status: string
  expiresAt: string
}

// ─────────────────────────────────────────────
// LOAN
// ─────────────────────────────────────────────
export interface Loan {
  id: string
  principal: number
  interestRate: number
  totalAmount: number
  dueDate: string
  status: LoanStatus
  notes?: string
  createdAt: string
  customer?: Pick<Customer, 'id' | 'fullName' | 'phone'>
}

// ─────────────────────────────────────────────
// KIXIKILA
// ─────────────────────────────────────────────
export interface KixikilaGroup {
  id: string
  name: string
  cycleType: string
  contributionAmount: number
  totalCycles: number
  currentCycle: number
  status: KixikilaStatus
  startDate: string
  members?: KixikilaMember[]
}

export interface KixikilaMember {
  id: string
  position: number
  isActive: boolean
  customer: Pick<Customer, 'id' | 'fullName' | 'phone'>
  payments?: KixikilaPayment[]
}

export interface KixikilaPayment {
  id: string
  cycleNumber: number
  amount: number
  isPaid: boolean
  paidAt?: string
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
export interface DashboardStats {
  totalActive: number
  totalOverdue: number
  totalDefaulted: number
  totalPaid: number
  totalAmountActive: number
}

export interface NetworkResult {
  id: string
  fullName: string
  phone: string
  neighborhood: string
  riskScore?: RiskScore
  networkDebtCount: number
  networkTotalDebt: number
  storesWithDebt: string[]
}
