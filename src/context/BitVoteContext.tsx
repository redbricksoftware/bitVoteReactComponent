import React, { createContext, useContext, useMemo, useEffect, useReducer, useCallback } from 'react'
import { ApiClient } from '../api/client'
import type { AuthTokens, User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; tokens: AuthTokens } }
  | { type: 'SET_TOKEN'; payload: string }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true, error: null }
    case 'LOGIN_SUCCESS':
      return {
        user: action.payload.user,
        token: action.payload.tokens.accessToken,
        refreshToken: action.payload.tokens.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }
    case 'SET_TOKEN':
      return { ...state, token: action.payload, isAuthenticated: true, isLoading: false }
    case 'AUTH_ERROR':
      return { ...state, isLoading: false, error: action.payload }
    case 'LOGOUT':
      return { user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false, error: null }
    case 'CLEAR_ERROR':
      return { ...state, error: null }
  }
}

interface BitVoteContextValue {
  client: ApiClient
  auth: AuthState
  authDispatch: React.Dispatch<AuthAction>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
}

const BitVoteContext = createContext<BitVoteContextValue | null>(null)

export function useBitVoteContext() {
  const ctx = useContext(BitVoteContext)
  if (!ctx) {
    throw new Error('useBitVoteContext must be used within a BitVoteProvider')
  }
  return ctx
}

interface BitVoteProviderProps {
  apiUrl: string
  token?: string
  children: React.ReactNode
}

export function BitVoteProvider({ apiUrl, token, children }: BitVoteProviderProps) {
  const client = useMemo(() => new ApiClient(apiUrl), [apiUrl])

  const initialState: AuthState = {
    user: null,
    token: token ?? null,
    refreshToken: null,
    isAuthenticated: !!token,
    isLoading: false,
    error: null,
  }

  const [auth, authDispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    client.setAccessToken(auth.token)
  }, [client, auth.token])

  useEffect(() => {
    client.setRefreshToken(auth.refreshToken)
  }, [client, auth.refreshToken])

  useEffect(() => {
    if (token) {
      authDispatch({ type: 'SET_TOKEN', payload: token })
    }
  }, [token])

  useEffect(() => {
    client.setOnAuthError(() => {
      const rt = client.getRefreshToken()
      if (rt) {
        client.setAccessToken(null)
        fetch(`${apiUrl}/v1/auth/refresh`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${rt}` },
        })
          .then((res) => {
            if (!res.ok) throw new Error('Refresh failed')
            return res.json()
          })
          .then((tokens: AuthTokens) => {
            authDispatch({
              type: 'LOGIN_SUCCESS',
              payload: { user: auth.user!, tokens },
            })
          })
          .catch(() => {
            authDispatch({ type: 'LOGOUT' })
          })
      } else {
        authDispatch({ type: 'LOGOUT' })
      }
    })
  }, [client, apiUrl, auth.user])

  const login = useCallback(
    async (email: string, password: string) => {
      authDispatch({ type: 'LOGIN_START' })
      try {
        const tokens = await client.post<AuthTokens>('/v1/auth/login', { email, password })
        client.setAccessToken(tokens.accessToken)
        client.setRefreshToken(tokens.refreshToken)
        authDispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: { userId: '', email, displayName: '' },
            tokens,
          },
        })
      } catch (err) {
        authDispatch({
          type: 'AUTH_ERROR',
          payload: err instanceof Error ? err.message : 'Login failed',
        })
      }
    },
    [client]
  )

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      authDispatch({ type: 'LOGIN_START' })
      try {
        const tokens = await client.post<AuthTokens>('/v1/auth/register', {
          email,
          password,
          displayName,
        })
        client.setAccessToken(tokens.accessToken)
        client.setRefreshToken(tokens.refreshToken)
        authDispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: { userId: '', email, displayName },
            tokens,
          },
        })
      } catch (err) {
        authDispatch({
          type: 'AUTH_ERROR',
          payload: err instanceof Error ? err.message : 'Registration failed',
        })
      }
    },
    [client]
  )

  const logout = useCallback(async () => {
    try {
      await client.post('/v1/auth/logout')
    } catch {
      // Logout best-effort
    }
    authDispatch({ type: 'LOGOUT' })
  }, [client])

  const value = useMemo<BitVoteContextValue>(
    () => ({ client, auth, authDispatch, login, register, logout }),
    [client, auth, authDispatch, login, register, logout]
  )

  return <BitVoteContext.Provider value={value}>{children}</BitVoteContext.Provider>
}
