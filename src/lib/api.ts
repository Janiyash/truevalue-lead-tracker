export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function parseResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T

  const contentType = res.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null)

  if (!res.ok) {
    const message =
      (payload && typeof payload === 'object' && 'error' in payload &&
        payload.error && typeof payload.error === 'object' && 'message' in payload.error &&
        typeof (payload.error as { message: unknown }).message === 'string'
        ? (payload.error as { message: string }).message
        : null) || `Request failed (${res.status})`
    const details =
      payload && typeof payload === 'object' && 'error' in payload &&
      payload.error && typeof payload.error === 'object' && 'details' in payload.error
        ? (payload.error as { details: unknown }).details
        : undefined
    throw new ApiError(res.status, message, details)
  }

  return payload as T
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  let res: Response
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new ApiError(0, 'Unable to reach the server. Make sure the API is running.')
  }
  return parseResponse<T>(res)
}

export { API_BASE_URL }
