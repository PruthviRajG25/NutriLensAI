import type {
  AuthResult,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/api'
import { apiClient, getApiErrorMessage } from './apiClient'

const MOCK_USERS_KEY = 'nutrilens_mock_users'
const MOCK_SESSION_KEY = 'nutrilens_mock_session'

/**
 * Frontend runs in temporary mock mode until the Node.js backend is connected in Milestone 11.
 * Set VITE_USE_MOCK_API=false in .env once the Express API is running.
 */
export const IS_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

interface StoredMockUser {
  id: string
  name: string
  email: string
  password: string
}

const DEFAULT_DEMO_USER: StoredMockUser = {
  id: 'mock-user-demo-1',
  name: 'Aarav Sharma',
  email: 'demo@nutrilens.ai',
  password: 'Password123',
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

function saveMockSession(user: AuthUser) {
  sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user))
}

export function getStoredMockSession(): AuthUser | null {
  if (!IS_MOCK_API) return null
  try {
    const raw = sessionStorage.getItem(MOCK_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AuthUser>
    if (parsed.id && parsed.name && parsed.email) {
      return { id: parsed.id, name: parsed.name, email: parsed.email }
    }
    return null
  } catch {
    return null
  }
}

export function clearStoredMockSession() {
  sessionStorage.removeItem(MOCK_SESSION_KEY)
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthResult> {
  if (IS_MOCK_API) {
    await new Promise((resolve) => setTimeout(resolve, 350))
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
    saveMockSession(publicUser)
    return { user: publicUser, token: null, isMock: true }
  }

  try {
    const { data } = await apiClient.post<{ token: string; user: AuthUser }>(
      '/auth/register',
      payload,
    )
    return { user: data.user, token: data.token, isMock: false }
  } catch (error) {
    throw new Error(getApiErrorMessage(error))
  }
}

export async function loginUser(payload: LoginPayload): Promise<AuthResult> {
  if (IS_MOCK_API) {
    await new Promise((resolve) => setTimeout(resolve, 300))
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
    saveMockSession(publicUser)
    return { user: publicUser, token: null, isMock: true }
  }

  try {
    const { data } = await apiClient.post<{ token: string; user: AuthUser }>(
      '/auth/login',
      payload,
    )
    return { user: data.user, token: data.token, isMock: false }
  } catch (error) {
    throw new Error(getApiErrorMessage(error))
  }
}
