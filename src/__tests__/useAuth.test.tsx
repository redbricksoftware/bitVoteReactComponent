import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuth } from '../hooks/useAuth'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com">{children}</BitVoteProvider>
}

describe('useAuth', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('returns unauthenticated state by default', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.token).toBeNull()
  })

  it('returns authenticated state when token provided', () => {
    function tokenWrapper({ children }: { children: React.ReactNode }) {
      return <BitVoteProvider apiUrl="https://api.test.com" token="my-jwt">{children}</BitVoteProvider>
    }
    const { result } = renderHook(() => useAuth(), { wrapper: tokenWrapper })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.token).toBe('my-jwt')
  })

  it('login sets authenticated state on success', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ accessToken: 'access-123', refreshToken: 'refresh-123' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => { await result.current.login('test@test.com', 'password123') })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.token).toBe('access-123')
  })

  it('login sets error on failure', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Invalid credentials' }), { status: 401 })
    )
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => { await result.current.login('bad@test.com', 'wrong') })
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.error).toBeTruthy()
  })
})
