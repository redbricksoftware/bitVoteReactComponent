import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResultsCards } from '../components/results/ResultsCards'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('ResultsCards', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders dimension tabs and ranked cards', async () => {
    const results = [
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i1', itemName: 'Pizza', meanRank: 1.2, deviation: 0.4, totalUsers: 5 },
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i2', itemName: 'Burger', meanRank: 2.0, deviation: 0.8, totalUsers: 5 },
      { dimensionId: 'd2', dimensionName: 'Speed', itemId: 'i1', itemName: 'Pizza', meanRank: 2.0, deviation: 0.5, totalUsers: 5 },
      { dimensionId: 'd2', dimensionName: 'Speed', itemId: 'i2', itemName: 'Burger', meanRank: 1.0, deviation: 0.0, totalUsers: 5 },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ResultsCards bitvoteId="bv1" />)
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /quality/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /speed/i })).toBeInTheDocument()
      expect(screen.getByText('Pizza')).toBeInTheDocument()
    })
  })

  it('switches dimension tabs', async () => {
    const user = userEvent.setup()
    const results = [
      { dimensionId: 'd1', dimensionName: 'Quality', itemId: 'i1', itemName: 'Pizza', meanRank: 1.0, deviation: 0.0, totalUsers: 5 },
      { dimensionId: 'd2', dimensionName: 'Speed', itemId: 'i2', itemName: 'Burger', meanRank: 1.0, deviation: 0.0, totalUsers: 5 },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ResultsCards bitvoteId="bv1" />)
    await waitFor(() => expect(screen.getByRole('tab', { name: /speed/i })).toBeInTheDocument())
    await user.click(screen.getByRole('tab', { name: /speed/i }))
    expect(screen.getByText('Burger')).toBeInTheDocument()
  })
})
