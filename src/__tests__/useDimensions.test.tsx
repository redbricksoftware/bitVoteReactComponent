import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useDimensions } from '../hooks/useDimensions'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useDimensions', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches dimensions on mount', async () => {
    const bitvote = {
      bitvoteId: 'bv1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [],
      dimensions: [{ dimensionId: 'd1', bitvoteId: 'bv1', name: 'Quality', questionTemplate: 'Which is better: {{a}} or {{b}}?' }],
      createdAt: '', updatedAt: '',
    }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    const { result } = renderHook(() => useDimensions('bv1'), { wrapper })
    await waitFor(() => {
      expect(result.current.dimensions).toHaveLength(1)
      expect(result.current.dimensions[0].name).toBe('Quality')
    })
  })

  it('adds a dimension and refetches', async () => {
    const initial = { bitvoteId: 'bv1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    const newDim = { dimensionId: 'd1', bitvoteId: 'bv1', name: 'Speed', questionTemplate: 'Which is faster: {{a}} or {{b}}?' }
    const afterAdd = { ...initial, dimensions: [newDim] }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(initial), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(newDim), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(afterAdd), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useDimensions('bv1'), { wrapper })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    await act(async () => { await result.current.addDimension('Speed', 'Which is faster: {{a}} or {{b}}?') })
    await waitFor(() => { expect(result.current.dimensions).toHaveLength(1) })
  })
})
