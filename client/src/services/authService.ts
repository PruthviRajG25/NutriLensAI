import axios from 'axios'
import type {
  AuthResult,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/api'
import { apiClient, getApiErrorMessage } from './apiClient'

const MOCK_USERS_KEY = 'nutrilens_mock_users'
const AUTH_SESSION_KEY = 'nutrilens_auth_session'

/**
 * Set VITE_USE_MOCK_API=false in client/.env to talk directly to the Node.js Express API.
 */
export const IS_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

interface StoredMockUser {
  id: string
  name: string
  email: string
  password: string
}

interface StoredSession {
  user: AuthUser
  token: string | null
  isMock: boolean
}

const DEFAULT_DEMO_USER: StoredMockUser = {
  id: 'mock-user-demo-1',
  name: 'Ananya Sharma',
  email: 'demo@nutrilens.ai',
  password: 'Password123',
}

function isBackendUnreachable(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  return !error.response || error.response.status >= 500
}

function readMockUsers(): StoredMockUser[] {
  try {
    const raw = sessionStorage.getItem(MOCK_USERS_KEY)
    if (!raw) return [DEFAULT_DEMO_USER]
    const parsed = JSON.parse(raw) as StoredMockUser[]
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [DEFAULT_DEMO_USER]
  } catch {
    return [DEFAULT_DEMO_USER]
  }
}

function writeMockUsers(users: StoredMockUser[]) {
  sessionStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users))
}

function saveSession(session: StoredSession) {
  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
}

export function getStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredSession>
    if (parsed.user?.id && parsed.user?.name && parsed.user?.email) {
      return {
        user: parsed.user,
        token: parsed.token ?? null,
        isMock: Boolean(parsed.isMock),
      }
    }
    return null
  } catch {
    return null
  }
}

export function clearStoredSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}

export function saveOAuthSession(user: AuthUser, token: string): AuthResult {
  const result: AuthResult = {
    user,
    token,
    isMock: false,
  }
  saveSession(result)
  return result
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthResult> {
  if (IS_MOCK_API) {
    await new Promise((resolve) => setTimeout(resolve, 300))
    const normalizedEmail = payload.email.trim().toLowerCase()
    const users = readMockUsers()

    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists.')
    }

    const newUser: StoredMockUser = {
      id: `mock-user-${Date.now()}`,
      name: payload.name.trim(),
      email: normalizedEmail,
      password: payload.password,
    }

    writeMockUsers([...users, newUser])
    const publicUser: AuthUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    }
    saveSession({ user: publicUser, token: null, isMock: true })
    return { user: publicUser, token: null, isMock: true }
  }

  try {
    const { data } = await apiClient.post<{
      success: boolean
      data: { token: string; user: AuthUser }
    }>('/auth/register', payload)
    const result: AuthResult = {
      user: data.data.user,
      token: data.data.token,
      isMock: false,
    }
    saveSession(result)
    return result
  } catch (error) {
    if (isBackendUnreachable(error)) {
      const normalizedEmail = payload.email.trim().toLowerCase()
      const users = readMockUsers()
      const match = users.find(
        (u) => u.email === normalizedEmail && u.password === payload.password,
      )
      if (!match) {
        throw new Error('Invalid email or password.')
      }
      const publicUser: AuthUser = {
        id: match.id,
        name: match.name,
        email: match.email,
      }
      saveSession({ user: publicUser, token: null, isMock: true })
      return { user: publicUser, token: null, isMock: true }
    }
    throw new Error(getApiErrorMessage(error))
  }
}

export async function loginUser(payload: LoginPayload): Promise<AuthResult> {
  if (IS_MOCK_API) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    const normalizedEmail = payload.email.trim().toLowerCase()
    const users = readMockUsers()
    const match = users.find(
      (u) => u.email === normalizedEmail && u.password === payload.password,
    )

    if (!match) {
      throw new Error('Invalid email or password.')
    }

    const publicUser: AuthUser = {
      id: match.id,
      name: match.name,
      email: match.email,
    }
    saveSession({ user: publicUser, token: null, isMock: true })
    return { user: publicUser, token: null, isMock: true }
  }

  try {
    const { data } = await apiClient.post<{
      success: boolean
      data: { token: string; user: AuthUser }
    }>('/auth/login', payload)
    const result: AuthResult = {
      user: data.data.user,
      token: data.data.token,
      isMock: false,
    }
    saveSession(result)
    return result
  } catch (error) {
    if (isBackendUnreachable(error)) {
      const normalizedEmail = payload.email.trim().toLowerCase()
      const users = readMockUsers()
      const match = users.find(
        (u) => u.email === normalizedEmail && u.password === payload.password,
      )
      if (!match) {
        throw new Error('Invalid email or password.')
      }
      const publicUser: AuthUser = {
        id: match.id,
        name: match.name,
        email: match.email,
      }
      saveSession({ user: publicUser, token: null, isMock: true })
      return { user: publicUser, token: null, isMock: true }
    }
    throw new Error(getApiErrorMessage(error))
  }
}
