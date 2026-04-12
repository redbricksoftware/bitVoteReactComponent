import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useBitvotes } from '../hooks/useBitvotes'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com" token="test-token">{children}</BitVoteProvider>
}

describe('useBitvotes', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('fetches bitvotes on mount', async () => {
    const bitvotes = [{ bitvoteId: '1', name: 'Test', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(bitvotes), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    const { result } = renderHook(() => useBitvotes(), { wrapper })
    await waitFor(() => { expect(result.current.bitvotes).toEqual(bitvotes) })
  })

  it('creates a bitvote and refetches', async () => {
    const existing = [{ bitvoteId: '1', name: 'Existing', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }]
    const created = { bitvoteId: '2', name: 'New', ownerId: 'u1', description: 'desc', votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    const afterCreate = [...existing, created]
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(existing), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(created), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(afterCreate), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const { result } = renderHook(() => useBitvotes(), { wrapper })
    await waitFor(() => { expect(result.current.bitvotes).toHaveLength(1) })
    await act(async () => { await result.current.create('New', 'desc') })
    await waitFor(() => { expect(result.current.bitvotes).toHaveLength(2) })
  })
})
