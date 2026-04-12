import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useProgress } from '../hooks/useProgress'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useProgress', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches progress on mount', async () => {
    const progress = [
      { dimensionId: 'd1', dimensionName: 'Quality', answered: 2, total: 3, complete: false },
      { dimensionId: 'd2', dimensionName: 'Speed', answered: 3, total: 3, complete: true },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useProgress('bv1'), { wrapper })
    await waitFor(() => { expect(result.current.progress).toHaveLength(2); expect(result.current.isComplete).toBe(false) })
  })

  it('isComplete is true when all dimensions complete', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify([{ dimensionId: 'd1', dimensionName: 'Quality', answered: 3, total: 3, complete: true }]), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useProgress('bv1'), { wrapper })
    await waitFor(() => { expect(result.current.isComplete).toBe(true) })
  })
})
