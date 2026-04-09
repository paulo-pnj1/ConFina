import { create } from 'zustand'

interface CustomerFilters {
  search: string
  riskLevel: string
  neighborhood: string
  page: number
}

interface CustomerStore {
  filters: CustomerFilters
  setSearch: (search: string) => void
  setRiskLevel: (level: string) => void
  setNeighborhood: (n: string) => void
  setPage: (page: number) => void
  resetFilters: () => void
}

const defaultFilters: CustomerFilters = {
  search: '',
  riskLevel: 'all',
  neighborhood: '',
  page: 1,
}

export const useCustomerStore = create<CustomerStore>((set) => ({
  filters: defaultFilters,
  setSearch: (search) => set((s) => ({ filters: { ...s.filters, search, page: 1 } })),
  setRiskLevel: (riskLevel) => set((s) => ({ filters: { ...s.filters, riskLevel, page: 1 } })),
  setNeighborhood: (neighborhood) => set((s) => ({ filters: { ...s.filters, neighborhood, page: 1 } })),
  setPage: (page) => set((s) => ({ filters: { ...s.filters, page } })),
  resetFilters: () => set({ filters: defaultFilters }),
}))
