import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  IS_MOCK_API,
  clearStoredMockSession,
  getStoredMockSession,
  loginUser,
  registerUser,
} from '../services/authService'
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/api'

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isMockMode: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    getStoredMockSession(),
  )

  const login = useCallback(async (payload: LoginPayload) => {
    const result = await loginUser(payload)
    setUser(result.user)
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const result = await registerUser(payload)
    setUser(result.user)
  }, [])

  const logout = useCallback(() => {
    clearStoredMockSession()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isMockMode: IS_MOCK_API,
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
