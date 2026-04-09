import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query'
import {
  customerService, debtService, paymentService,
  scoreService, storeService, insuranceService, loanService, kixikilaService,
} from '@/services'
import { Customer, Debt, CreateDebtPayload, CreatePaymentPayload } from '@/types'

// ── Query keys ────────────────────────────────────────────────────────────────
export const queryKeys = {
  customers: {
    all: ['customers'] as const,
    list: (params: any) => ['customers', 'list', params] as const,
    detail: (id: string) => ['customers', 'detail', id] as const,
    stats: ['customers', 'stats'] as const,
    network: (q: string) => ['customers', 'network', q] as const,
  },
  debts: {
    all: ['debts'] as const,
    list: (params: any) => ['debts', 'list', params] as const,
    detail: (id: string) => ['debts', 'detail', id] as const,
    dashboard: ['debts', 'dashboard'] as const,
  },
  payments: {
    byDebt: (debtId: string) => ['payments', 'debt', debtId] as const,
    byStore: (page: number) => ['payments', 'store', page] as const,
  },
  score: {
    customer: (id: string) => ['score', 'customer', id] as const,
    leaderboard: (level?: string) => ['score', 'leaderboard', level] as const,
    network: ['score', 'network'] as const,
  },
  store: {
    profile: ['store', 'profile'] as const,
    metrics: ['store', 'metrics'] as const,
  },
  insurance: { list: ['insurance', 'list'] as const },
  loans: { list: (page: number) => ['loans', 'list', page] as const },
  kixikila: {
    groups: ['kixikila', 'groups'] as const,
    group: (id: string) => ['kixikila', 'group', id] as const,
  },
}

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
export function useCustomers(params?: any) {
  return useQuery({
    queryKey: queryKeys.customers.list(params),
    queryFn: () => customerService.list(params),
    staleTime: 30_000,
  })
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: queryKeys.customers.detail(id),
    queryFn: () => customerService.get(id),
    enabled: !!id,
  })
}

export function useCustomerStats() {
  return useQuery({
    queryKey: queryKeys.customers.stats,
    queryFn: customerService.getStats,
    staleTime: 60_000,
  })
}

export function useNetworkSearch(q: string) {
  return useQuery({
    queryKey: queryKeys.customers.network(q),
    queryFn: () => customerService.networkSearch(q),
    enabled: q.length >= 2,
    staleTime: 10_000,
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: customerService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.customers.all }),
  })
}

export function useUpdateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Customer> }) =>
      customerService.update(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all })
      qc.invalidateQueries({ queryKey: queryKeys.customers.detail(id) })
    },
  })
}

// ── DEBTS ─────────────────────────────────────────────────────────────────────
export function useDebts(params?: any) {
  return useQuery({
    queryKey: queryKeys.debts.list(params),
    queryFn: () => debtService.list(params),
    staleTime: 30_000,
  })
}

export function useDebt(id: string) {
  return useQuery({
    queryKey: queryKeys.debts.detail(id),
    queryFn: () => debtService.get(id),
    enabled: !!id,
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.debts.dashboard,
    queryFn: debtService.getDashboardStats,
    refetchInterval: 60_000, // refresh every minute
    staleTime: 30_000,
  })
}

export function useCreateDebt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: debtService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.debts.all })
      qc.invalidateQueries({ queryKey: queryKeys.debts.dashboard })
      qc.invalidateQueries({ queryKey: queryKeys.customers.all })
    },
  })
}

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
export function usePaymentsByDebt(debtId: string) {
  return useQuery({
    queryKey: queryKeys.payments.byDebt(debtId),
    queryFn: () => paymentService.listByDebt(debtId),
    enabled: !!debtId,
  })
}

export function useCreatePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: paymentService.create,
    onSuccess: (_, payload) => {
      qc.invalidateQueries({ queryKey: queryKeys.debts.all })
      qc.invalidateQueries({ queryKey: queryKeys.debts.dashboard })
      qc.invalidateQueries({ queryKey: queryKeys.payments.byDebt(payload.debtId) })
      qc.invalidateQueries({ queryKey: queryKeys.customers.all })
    },
  })
}

// ── SCORE ─────────────────────────────────────────────────────────────────────
export function useScore(customerId: string) {
  return useQuery({
    queryKey: queryKeys.score.customer(customerId),
    queryFn: () => scoreService.get(customerId),
    enabled: !!customerId,
    staleTime: 30_000,
  })
}

export function useScoreLeaderboard(riskLevel?: string) {
  return useQuery({
    queryKey: queryKeys.score.leaderboard(riskLevel),
    queryFn: () => scoreService.getLeaderboard(riskLevel),
    staleTime: 60_000,
  })
}

export function useNetworkStats() {
  return useQuery({
    queryKey: queryKeys.score.network,
    queryFn: scoreService.getNetworkStats,
    staleTime: 120_000,
  })
}

// ── STORE ─────────────────────────────────────────────────────────────────────
export function useStore() {
  return useQuery({
    queryKey: queryKeys.store.profile,
    queryFn: storeService.get,
    staleTime: 300_000,
  })
}

export function useStoreMetrics() {
  return useQuery({
    queryKey: queryKeys.store.metrics,
    queryFn: storeService.getMetrics,
    staleTime: 60_000,
  })
}

// ── INSURANCE ─────────────────────────────────────────────────────────────────
export function useInsurance() {
  return useQuery({
    queryKey: queryKeys.insurance.list,
    queryFn: insuranceService.list,
    staleTime: 60_000,
  })
}

export function useCreateInsurance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ debtId, type }: { debtId: string; type: any }) =>
      insuranceService.create(debtId, type),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.insurance.list })
      qc.invalidateQueries({ queryKey: queryKeys.debts.all })
    },
  })
}

// ── LOANS ─────────────────────────────────────────────────────────────────────
export function useLoans(page = 1) {
  return useQuery({
    queryKey: queryKeys.loans.list(page),
    queryFn: () => loanService.list(page),
    staleTime: 60_000,
  })
}

export function useCreateLoan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: loanService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['loans'] }),
  })
}

// ── KIXIKILA ──────────────────────────────────────────────────────────────────
export function useKixikilaGroups() {
  return useQuery({
    queryKey: queryKeys.kixikila.groups,
    queryFn: kixikilaService.listGroups,
    staleTime: 60_000,
  })
}

export function useKixikilaGroup(id: string) {
  return useQuery({
    queryKey: queryKeys.kixikila.group(id),
    queryFn: () => kixikilaService.getGroup(id),
    enabled: !!id,
  })
}

// ── DELETE CUSTOMER ───────────────────────────────────────────────────────────
export function useDeleteCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => customerService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.customers.all }),
  })
}

// ── UPDATE DEBT ───────────────────────────────────────────────────────────────
export function useUpdateDebt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => debtService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.debts.all })
      qc.invalidateQueries({ queryKey: queryKeys.debts.dashboard })
    },
  })
}

// ── RECALCULATE SCORE ─────────────────────────────────────────────────────────
export function useRecalculateScore() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (customerId: string) => scoreService.recalculate(customerId),
    onSuccess: (_, customerId) => {
      qc.invalidateQueries({ queryKey: queryKeys.score.customer(customerId) })
      qc.invalidateQueries({ queryKey: queryKeys.customers.all })
    },
  })
}

// ── UPDATE STORE ──────────────────────────────────────────────────────────────
export function useUpdateStore() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: any) => storeService.update(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.store.profile }),
  })
}

// ── CLAIM INSURANCE ───────────────────────────────────────────────────────────
export function useClaimInsurance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (policyId: string) => insuranceService.claim(policyId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.insurance.list }),
  })
}

// ── LOAN MUTATIONS ────────────────────────────────────────────────────────────
export function useRepayLoan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => loanService.repay(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['loans'] }),
  })
}

export function useDefaultLoan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => loanService.markDefaulted(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['loans'] }),
  })
}

// ── KIXIKILA MUTATIONS ────────────────────────────────────────────────────────
export function useCreateKixikilaGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: kixikilaService.createGroup,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.kixikila.groups }),
  })
}

export function useAddKixikilaMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ groupId, payload }: { groupId: string; payload: any }) =>
      kixikilaService.addMember(groupId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.kixikila.groups }),
  })
}

export function useRecordKixikilaPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: kixikilaService.recordPayment,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.kixikila.groups }),
  })
}
