import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useResults } from '../hooks/useResults'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useResults', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches results on mount', async () => {
    const results = [
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i1', itemName: 'Pizza', meanRank: 1.2, deviation: 0.4, totalUsers: 5 },
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i2', itemName: 'Burger', meanRank: 1.8, deviation: 0.6, totalUsers: 5 },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useResults('bv1'), { wrapper })
    await waitFor(() => { expect(result.current.results).toHaveLength(2); expect(result.current.results[0].itemName).toBe('Pizza') })
  })
})
