import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import Cookies from 'js-cookie'
import { AuthUser, LoginPayload, RegisterPayload } from '@/types'
import { authService } from '@/services'

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: AuthUser) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (payload) => {
        set({ isLoading: true })
        try {
          const tokens = await authService.login(payload)
          Cookies.set('access_token', tokens.accessToken, { expires: 7, secure: true })
          Cookies.set('refresh_token', tokens.refreshToken, { expires: 30, secure: true })
          set({ user: tokens.user, isAuthenticated: true })
        } finally {
          set({ isLoading: false })
        }
      },

      register: async (payload) => {
        set({ isLoading: true })
        try {
          const tokens = await authService.register(payload)
          Cookies.set('access_token', tokens.accessToken, { expires: 7, secure: true })
          Cookies.set('refresh_token', tokens.refreshToken, { expires: 30, secure: true })
          set({ user: tokens.user, isAuthenticated: true })
        } finally {
          set({ isLoading: false })
        }
      },

      logout: async () => {
        try { await authService.logout() } catch { /* ignore */ }
        Cookies.remove('access_token')
        Cookies.remove('refresh_token')
        set({ user: null, isAuthenticated: false })
        window.location.href = '/login'
      },

      setUser: (user) => set({ user, isAuthenticated: true }),
    }),
    {
      name: 'ci-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
)
