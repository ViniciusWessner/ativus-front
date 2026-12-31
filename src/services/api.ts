const DEFAULT_API_URL = 'http://localhost:8081/api/v1'
const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(
  /\/$/,
  '',
)

export class ApiError extends Error {
  public status: number
  public data?: unknown

  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function buildUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_URL}${normalizedPath}`
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text()

  if (!text) {
    return undefined as T
  }

  try {
    return JSON.parse(text) as T
  } catch {
    throw new ApiError(
      'A API respondeu com conteúdo inválido.',
      response.status,
      text,
    )
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  })

  const data = await parseResponse<T>(response)

  if (!response.ok) {
    const message = getErrorMessage(data, response.status)

    throw new ApiError(message, response.status, data)
  }

  return data
}

export const api = {
  get<T>(path: string) {
    return request<T>(path, { method: 'GET' })
  },

  post<T>(path: string, body: unknown) {
    return request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  put<T>(path: string, body: unknown) {
    return request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    })
  },

  delete<T>(path: string) {
    return request<T>(path, { method: 'DELETE' })
  },
}

function getErrorMessage(data: unknown, status: number) {
  if (typeof data !== 'object' || data === null) {
    return `Erro na API (${status}).`
  }

  if ('error' in data && typeof data.error === 'string') {
    return data.error
  }

  if ('message' in data && typeof data.message === 'string') {
    return data.message
  }

  return `Erro na API (${status}).`
}
