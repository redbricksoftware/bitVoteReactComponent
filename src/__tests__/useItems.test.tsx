import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useItems } from '../hooks/useItems'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useItems', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches items on mount via bitvote detail', async () => {
    const bitvote = {
      bitvoteId: 'bv1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false,
      items: [{ itemId: 'i1', bitvoteId: 'bv1', name: 'Item 1', description: null, sortOrder: 0 }],
      dimensions: [], createdAt: '', updatedAt: '',
    }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    const { result } = renderHook(() => useItems('bv1'), { wrapper })
    await waitFor(() => {
      expect(result.current.items).toHaveLength(1)
      expect(result.current.items[0].name).toBe('Item 1')
    })
  })

  it('adds an item and refetches', async () => {
    const initial = { bitvoteId: 'bv1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    const newItem = { itemId: 'i1', bitvoteId: 'bv1', name: 'New', description: null, sortOrder: 0 }
    const afterAdd = { ...initial, items: [newItem] }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(initial), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(newItem), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(afterAdd), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useItems('bv1'), { wrapper })
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    await act(async () => { await result.current.addItem('New') })
    await waitFor(() => { expect(result.current.items).toHaveLength(1) })
  })
})
