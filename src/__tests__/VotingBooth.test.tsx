import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VotingBooth } from '../components/voter/VotingBooth'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('VotingBooth', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders the question with two item choices', async () => {
    const question = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better: Pizza or Burger?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i2', name: 'Burger' } }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(question), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<VotingBooth bitvoteId="bv1" />)
    await waitFor(() => {
      expect(screen.getByText('Which is better: Pizza or Burger?')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /pizza/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /burger/i })).toBeInTheDocument()
    })
  })

  it('submits A_BETTER when first item clicked', async () => {
    const user = userEvent.setup()
    const question = { dimensionId: 'd1', dimensionName: 'Quality', questionText: 'Which is better?', itemA: { itemId: 'i1', name: 'Pizza' }, itemB: { itemId: 'i2', name: 'Burger' } }
    const fetchSpy = vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(question), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<VotingBooth bitvoteId="bv1" />)
    await waitFor(() => expect(screen.getByRole('button', { name: /pizza/i })).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: /pizza/i }))
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith('https://api.test.com/v1/voting/bv1/answer', expect.objectContaining({ method: 'POST', body: JSON.stringify({ dimensionId: 'd1', itemAId: 'i1', itemBId: 'i2', result: 'A_BETTER' }) }))
    })
  })

  it('shows completion message when no more questions', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<VotingBooth bitvoteId="bv1" />)
    await waitFor(() => { expect(screen.getByText(/voting complete/i)).toBeInTheDocument() })
  })
})
