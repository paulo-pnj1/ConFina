import { AxiosError } from 'axios'

export interface ApiError {
  message: string | string[]
  statusCode: number
  path?: string
}

/**
 * Extracts a human-readable error message from an Axios error response.
 * Handles both array and string message formats from NestJS ValidationPipe.
 */
export function getErrorMessage(error: unknown, fallback = 'Ocorreu um erro. Tente novamente.'): string {
  if (error instanceof Error) {
    const axiosError = error as AxiosError<{ message: string | string[]; statusCode: number }>
    const data = axiosError.response?.data

    if (!data) {
      if (axiosError.code === 'ECONNREFUSED' || axiosError.code === 'ERR_NETWORK') {
        return 'Sem ligação ao servidor. Verifique a sua conexão.'
      }
      return axiosError.message || fallback
    }

    if (Array.isArray(data.message)) {
      return data.message[0] || fallback
    }

    if (typeof data.message === 'string') {
      return data.message
    }
  }

  return fallback
}

/**
 * Returns true if this is a 401 Unauthorized error.
 */
export function isUnauthorized(error: unknown): boolean {
  const axiosError = error as AxiosError
  return axiosError?.response?.status === 401
}

/**
 * Returns true if this is a 404 Not Found error.
 */
export function isNotFound(error: unknown): boolean {
  const axiosError = error as AxiosError
  return axiosError?.response?.status === 404
}

/**
 * Returns true if this is a 409 Conflict error (e.g. duplicate phone).
 */
export function isConflict(error: unknown): boolean {
  const axiosError = error as AxiosError
  return axiosError?.response?.status === 409
}

/**
 * Returns true if this is a validation error (422 or 400 with array messages).
 */
export function isValidationError(error: unknown): boolean {
  const axiosError = error as AxiosError<{ message: any }>
  const status = axiosError?.response?.status
  const msg = axiosError?.response?.data?.message
  return (status === 400 || status === 422) && Array.isArray(msg)
}
