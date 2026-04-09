import api from '@/lib/api'
import {
  AuthTokens, LoginPayload, RegisterPayload, AuthUser,
  Customer, CreateDebtPayload, Debt, CreatePaymentPayload,
  Payment, PaginatedResponse, DashboardStats, NetworkResult,
} from '@/types'

// ─────────────────────────────────────────────
// AUTH SERVICE
// ─────────────────────────────────────────────
export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokens> {
    const { data } = await api.post('/auth/login', payload)
    return data
  },
  async register(payload: RegisterPayload): Promise<AuthTokens> {
    const { data } = await api.post('/auth/register', payload)
    return data
  },
  async refresh(refreshToken: string): Promise<Pick<AuthTokens, 'accessToken'>> {
    const { data } = await api.post('/auth/refresh', { refreshToken })
    return data
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },
  async getMe(): Promise<AuthUser> {
    const { data } = await api.get('/auth/me')
    return data
  },
}

// ─────────────────────────────────────────────
// CUSTOMER SERVICE — full CRUD
// ─────────────────────────────────────────────
export const customerService = {
  async list(params?: {
    search?: string; neighborhood?: string; riskLevel?: string; page?: number; limit?: number
  }): Promise<PaginatedResponse<Customer>> {
    const { data } = await api.get('/customers', { params })
    return data
  },
  async get(id: string): Promise<Customer> {
    const { data } = await api.get(`/customers/${id}`)
    return data
  },
  async create(payload: Partial<Customer>): Promise<Customer> {
    const { data } = await api.post('/customers', payload)
    return data
  },
  async update(id: string, payload: Partial<Customer>): Promise<Customer> {
    const { data } = await api.patch(`/customers/${id}`, payload)
    return data
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/customers/${id}`)
  },
  async networkSearch(q: string): Promise<NetworkResult[]> {
    const { data } = await api.get('/customers/network/search', { params: { q } })
    return data
  },
  async getStats(): Promise<{ total: number; byRisk: any[] }> {
    const { data } = await api.get('/customers/stats')
    return data
  },
}

// ─────────────────────────────────────────────
// DEBT SERVICE — full CRUD
// ─────────────────────────────────────────────
export const debtService = {
  async list(params?: {
    status?: string; customerId?: string; isInsured?: boolean; page?: number; limit?: number
  }): Promise<PaginatedResponse<Debt>> {
    const { data } = await api.get('/debts', { params })
    return data
  },
  async get(id: string): Promise<Debt> {
    const { data } = await api.get(`/debts/${id}`)
    return data
  },
  async create(payload: CreateDebtPayload): Promise<Debt> {
    const { data } = await api.post('/debts', payload)
    return data
  },
  async update(id: string, payload: Partial<CreateDebtPayload>): Promise<Debt> {
    const { data } = await api.patch(`/debts/${id}`, payload)
    return data
  },
  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await api.get('/debts/dashboard/stats')
    return data
  },
}

// ─────────────────────────────────────────────
// PAYMENT SERVICE
// ─────────────────────────────────────────────
export const paymentService = {
  async create(payload: CreatePaymentPayload): Promise<{ payment: Payment; isFullyPaid: boolean; remainingAmount: number }> {
    const { data } = await api.post('/payments', payload)
    return data
  },
  async listByDebt(debtId: string): Promise<Payment[]> {
    const { data } = await api.get(`/payments/debt/${debtId}`)
    return data
  },
  async listByStore(page?: number, limit?: number): Promise<PaginatedResponse<Payment>> {
    const { data } = await api.get('/payments/store', { params: { page, limit } })
    return data
  },
}

// ─────────────────────────────────────────────
// SCORE SERVICE
// ─────────────────────────────────────────────
export const scoreService = {
  async get(customerId: string) {
    const { data } = await api.get(`/score/customer/${customerId}`)
    return data
  },
  async recalculate(customerId: string) {
    const { data } = await api.post(`/score/customer/${customerId}/recalculate`)
    return data
  },
  async getLeaderboard(riskLevel?: string) {
    const { data } = await api.get('/score/leaderboard', { params: { riskLevel } })
    return data
  },
  async getNetworkStats() {
    const { data } = await api.get('/score/network/stats')
    return data
  },
}

// ─────────────────────────────────────────────
// STORE SERVICE — full CRUD
// ─────────────────────────────────────────────
export const storeService = {
  async get() {
    const { data } = await api.get('/store')
    return data
  },
  async update(payload: any) {
    const { data } = await api.patch('/store', payload)
    return data
  },
  async getMetrics() {
    const { data } = await api.get('/store/metrics')
    return data
  },
}

// ─────────────────────────────────────────────
// INSURANCE SERVICE — full CRUD
// ─────────────────────────────────────────────
export const insuranceService = {
  async create(debtId: string, type: 'BASIC' | 'INTERMEDIATE' | 'PREMIUM') {
    const { data } = await api.post('/insurance', { debtId, type })
    return data
  },
  async list() {
    const { data } = await api.get('/insurance')
    return data
  },
  async claim(policyId: string) {
    const { data } = await api.post(`/insurance/${policyId}/claim`)
    return data
  },
}

// ─────────────────────────────────────────────
// LOAN SERVICE — full CRUD
// ─────────────────────────────────────────────
export const loanService = {
  async create(payload: any) {
    const { data } = await api.post('/loans', payload)
    return data
  },
  async list(page?: number) {
    const { data } = await api.get('/loans', { params: { page } })
    return data
  },
  async repay(id: string) {
    const { data } = await api.patch(`/loans/${id}/repay`)
    return data
  },
  async markDefaulted(id: string) {
    const { data } = await api.patch(`/loans/${id}/default`)
    return data
  },
}

// ─────────────────────────────────────────────
// KIXIKILA SERVICE — full CRUD
// ─────────────────────────────────────────────
export const kixikilaService = {
  async createGroup(payload: any) {
    const { data } = await api.post('/kixikila/groups', payload)
    return data
  },
  async listGroups() {
    const { data } = await api.get('/kixikila/groups')
    return data
  },
  async getGroup(id: string) {
    const { data } = await api.get(`/kixikila/groups/${id}`)
    return data
  },
  async addMember(groupId: string, payload: any) {
    const { data } = await api.post(`/kixikila/groups/${groupId}/members`, payload)
    return data
  },
  async recordPayment(payload: any) {
    const { data } = await api.post('/kixikila/payments', payload)
    return data
  },
}

// ─────────────────────────────────────────────
// NOTIFICATION SERVICE
// ─────────────────────────────────────────────
export const notificationService = {
  async list(page?: number) {
    const { data } = await api.get('/notifications', { params: { page } })
    return data
  },
  async send(payload: { customerId?: string; channel: string; title: string; message: string }) {
    const { data } = await api.post('/notifications', payload)
    return data
  },
}
