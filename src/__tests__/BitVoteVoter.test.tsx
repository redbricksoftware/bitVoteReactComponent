import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { BitVoteVoter } from '../components/composed/BitVoteVoter'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

describe('BitVoteVoter', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('shows auth gate when not authenticated', () => {
    render(<BitVoteProvider apiUrl="https://api.test.com"><BitVoteVoter bitvoteId="bv1" /></BitVoteProvider>)
    expect(screen.getByRole('tab', { name: /log in/i })).toBeInTheDocument()
  })

  it('shows voting booth and progress when authenticated', async () => {
    const question = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i2', name: 'Burger' } }
    const progress = [{ dimensionId: 'd1', dimensionName: 'Quality', answered: 1, total: 3, complete: false }]
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(question), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(question), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token"><BitVoteVoter bitvoteId="bv1" /></BitVoteProvider>)
    await waitFor(() => {
      expect(screen.getByText('Which is better?')).toBeInTheDocument()
      expect(screen.getByText('1 / 3')).toBeInTheDocument()
    })
  })

  it('shows results when voting is complete', async () => {
    const progress = [{ dimensionId: 'd1', dimensionName: 'Quality', answered: 3, total: 3, complete: true }]
    const results = [{ dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i1', itemName: 'Pizza', meanRank: 1.0, deviation: 0.0, totalUsers: 1 }]
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token"><BitVoteVoter bitvoteId="bv1" /></BitVoteProvider>)
    await waitFor(() => { expect(screen.getByText(/voting complete/i)).toBeInTheDocument() })
  })
})
