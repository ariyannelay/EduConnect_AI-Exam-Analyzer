import { create } from 'zustand'

export interface User {
  id: number
  email: string
  role: 'FACULTY' | 'STUDENT' | 'ADMIN'
  username: string
  first_name: string
  last_name: string
}

interface AuthState {
  token: string | null
  user: User | null
  login: (token: string, user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('access_token') || null,
  user: JSON.parse(localStorage.getItem('user_details') || 'null'),
  login: (token, user) => {
    localStorage.setItem('access_token', token)
    localStorage.setItem('user_details', JSON.stringify(user))
    set({ token, user })
  },
  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_details')
    set({ token: null, user: null })
  },
}))
