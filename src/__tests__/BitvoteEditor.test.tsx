import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BitvoteEditor } from '../components/owner/BitvoteEditor'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('BitvoteEditor', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders bitvote details after loading', async () => {
    const bitvote = { bitvoteId: '1', name: 'My Vote', ownerId: 'u1', description: 'A desc', votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<BitvoteEditor bitvoteId="1" />)
    await waitFor(() => {
      expect(screen.getByDisplayValue('My Vote')).toBeInTheDocument()
      expect(screen.getByDisplayValue('A desc')).toBeInTheDocument()
    })
  })

  it('toggles voting open/closed', async () => {
    const user = userEvent.setup()
    const bitvote = { bitvoteId: '1', name: 'My Vote', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...bitvote, votingOpen: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...bitvote, votingOpen: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<BitvoteEditor bitvoteId="1" />)
    await waitFor(() => expect(screen.getByText(/open voting/i)).toBeInTheDocument())
    await user.click(screen.getByText(/open voting/i))
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('https://api.test.com/v1/bitvotes/1', expect.objectContaining({ method: 'PATCH', body: expect.stringContaining('"votingOpen":true') }))
    })
  })
})
