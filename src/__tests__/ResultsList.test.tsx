import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { ResultsList } from '../components/results/ResultsList'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('ResultsList', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders ranked items grouped by dimension', async () => {
    const results = [
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i1', itemName: 'Pizza', meanRank: 1.2, deviation: 0.4, totalUsers: 5 },
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i2', itemName: 'Burger', meanRank: 2.0, deviation: 0.8, totalUsers: 5 },
      { dimensionId: 'd2', dimensionName: 'Speed', itemId: 'i1', itemName: 'Pizza', meanRank: 2.0, deviation: 0.5, totalUsers: 5 },
      { dimensionId: 'd2', dimensionName: 'Speed', itemId: 'i2', itemName: 'Burger', meanRank: 1.0, deviation: 0.0, totalUsers: 5 },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ResultsList bitvoteId="bv1" />)
    await waitFor(() => {
      expect(screen.getByText('Quality')).toBeInTheDocument()
      expect(screen.getByText('Speed')).toBeInTheDocument()
      expect(screen.getAllByText('Pizza')).toHaveLength(2)
      expect(screen.getAllByText('Burger')).toHaveLength(2)
    })
  })

  it('shows empty state when no results', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ResultsList bitvoteId="bv1" />)
    await waitFor(() => { expect(screen.getByText(/no results/i)).toBeInTheDocument() })
  })
})
