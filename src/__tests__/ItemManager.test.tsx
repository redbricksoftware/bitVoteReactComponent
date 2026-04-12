import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ItemManager } from '../components/owner/ItemManager'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('ItemManager', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders existing items', async () => {
    const bitvote = { bitvoteId: '1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [{ itemId: 'i1', bitvoteId: '1', name: 'Pizza', description: null, sortOrder: 0 }, { itemId: 'i2', bitvoteId: '1', name: 'Burger', description: 'Tasty', sortOrder: 1 }], dimensions: [], createdAt: '', updatedAt: '' }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ItemManager bitvoteId="1" />)
    await waitFor(() => { expect(screen.getByText('Pizza')).toBeInTheDocument(); expect(screen.getByText('Burger')).toBeInTheDocument() })
  })

  it('adds a new item', async () => {
    const user = userEvent.setup()
    const bitvote = { bitvoteId: '1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ itemId: 'i1', name: 'Sushi' }), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...bitvote, items: [{ itemId: 'i1', bitvoteId: '1', name: 'Sushi', description: null, sortOrder: 0 }] }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ItemManager bitvoteId="1" />)
    await waitFor(() => expect(screen.getByPlaceholderText(/item name/i)).toBeInTheDocument())
    await user.type(screen.getByPlaceholderText(/item name/i), 'Sushi')
    await user.click(screen.getByRole('button', { name: /add/i }))
    await waitFor(() => { expect(screen.getByText('Sushi')).toBeInTheDocument() })
  })
})
