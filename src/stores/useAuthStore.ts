import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { users } from '@/mock'

interface AuthState {
  isLoggedIn: boolean
  user: User | null
  token: string | null
  login: (phone: string, code: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      user: null,
      token: null,
      login: async (_phone: string, _code: string) => {
        const user = users[0]
        const token = 'mock-token-' + Date.now()
        set({ isLoggedIn: true, user, token })
      },
      logout: () => {
        set({ isLoggedIn: false, user: null, token: null })
      },
      setUser: (user: User) => {
        set({ user })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        user: state.user,
        token: state.token,
      }),
    },
  ),
)
