export interface ApiErrorDetail {
  field?: string
  message: string
}

export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: ApiErrorDetail[]
  }
}

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface AuthResult {
  user: AuthUser
  token: string | null
  isMock: boolean
}

export interface NutritionFields {
  productName: string | null
  servingSize: string | null
  calories: number | null
  proteinG: number | null
  carbohydratesG: number | null
  totalFatG: number | null
  saturatedFatG: number | null
  transFatG: number | null
  totalSugarG: number | null
  addedSugarG: number | null
  sodiumMg: number | null
}
