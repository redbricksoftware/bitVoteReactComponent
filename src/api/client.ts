export class NetworkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'NetworkError'
  }
}

export class AuthError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'AuthError'
  }
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

export class ApiClient {
  private accessToken: string | null = null
  private refreshToken: string | null = null
  private onAuthError: (() => void) | null = null

  constructor(private baseUrl: string) {}

  setAccessToken(token: string | null) {
    this.accessToken = token
  }

  setRefreshToken(token: string | null) {
    this.refreshToken = token
  }

  setOnAuthError(handler: () => void) {
    this.onAuthError = handler
  }

  getRefreshToken(): string | null {
    return this.refreshToken
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {}

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`
    }

    let response: Response
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      })
    } catch (err) {
      throw new NetworkError(err instanceof Error ? err.message : 'Network request failed')
    }

    if (response.status === 401) {
      this.onAuthError?.()
      const errorBody = await response.json().catch(() => ({ message: 'Unauthorized' }))
      throw new AuthError(errorBody.message ?? 'Unauthorized', 401)
    }

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: 'Request failed' }))
      throw new ApiError(errorBody.message ?? 'Request failed', response.status)
    }

    const text = await response.text()
    if (!text) {
      return null as T
    }
    return JSON.parse(text)
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path)
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>('POST', path, body)
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>('PATCH', path, body)
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path)
  }
}
