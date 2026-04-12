import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useVoting } from '../hooks/useVoting'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useVoting', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches a question on mount', async () => {
    const question = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better: Pizza or Burger?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i2', name: 'Burger' } }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(question), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useVoting('bv1'), { wrapper })
    await waitFor(() => { expect(result.current.question).toEqual(question) })
  })

  it('submits an answer and fetches next question', async () => {
    const q1 = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better: Pizza or Burger?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i2', name: 'Burger' } }
    const q2 = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better: Pizza or Sushi?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i3', name: 'Sushi' } }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(q1), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(q2), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useVoting('bv1'), { wrapper })
    await waitFor(() => expect(result.current.question).toBeTruthy())
    await act(async () => { await result.current.submitAnswer({ dimensionId: 'd1', itemAId: 'i1', itemBId: 'i2', result: 'A_BETTER' }) })
    await waitFor(() => { expect(result.current.question?.itemB.name).toBe('Sushi') })
  })

  it('sets question to null when voting is complete', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useVoting('bv1'), { wrapper })
    await waitFor(() => { expect(result.current.isLoading).toBe(false); expect(result.current.question).toBeNull() })
  })
})
