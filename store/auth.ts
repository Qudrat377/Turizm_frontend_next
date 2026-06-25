import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { auth } from '@/lib/services'

export interface User {
  id: string; name: string; email: string
  role: number; is_verified: boolean; is_active: boolean
  avatar?: string; phone?: string; bio?: string
}

interface S {
  user: User | null
  token: string | null
  ok: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  fetchMe: () => Promise<void>
  setTokens: (a: string, r: string, u?: User) => void
}

export const useAuth = create<S>()(
  persist((set, get) => ({
    user: null, token: null, ok: false, loading: false,

    setTokens: (a, r, u) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('gc_access', a)
        localStorage.setItem('gc_refresh', r)
      }
      set({ token: a, ok: true, ...(u ? { user: u } : {}) })
    },

    login: async (email, password) => {
      set({ loading: true })
      try {
        const { data } = await auth.signIn({ email, password })
        get().setTokens(data.access_token, data.refresh_token, data.user)
      } finally { set({ loading: false }) }
    },

    logout: async () => {
      try { await auth.logout() } catch {}
      if (typeof window !== 'undefined') {
        localStorage.removeItem('gc_access')
        localStorage.removeItem('gc_refresh')
      }
      set({ user: null, token: null, ok: false })
    },

    fetchMe: async () => {
      try {
        const { data } = await auth.me()
        set({ user: data, ok: true })
      } catch { set({ ok: false }) }
    },
  }), {
    name: 'gc-auth',
    partialize: s => ({ user: s.user, token: s.token, ok: s.ok }),
  })
)
