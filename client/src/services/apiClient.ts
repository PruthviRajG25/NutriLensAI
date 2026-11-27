import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

const AUTH_SESSION_STORAGE_KEY = 'nutrilens_auth_session'

/**
 * Shared Axios client for communicating exclusively with the Node.js Express backend.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { token?: string | null }
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`
      }
    }
  } catch {
    // Ignore storage parsing errors and continue without auth header.
  }
  return config
})

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const serverMessage = (
      error.response?.data as { error?: { message?: string } } | undefined
    )?.error?.message
    if (serverMessage) {
      return serverMessage
    }
    if (error.message) {
      return error.message
    }
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'An unexpected error occurred. Please try again.'
}
