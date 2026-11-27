import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

/**
 * Shared Axios client for communicating exclusively with the Node.js Express backend.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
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
  return 'An unexpected error occurred. Please try again.'
}
