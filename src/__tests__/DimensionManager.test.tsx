import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DimensionManager } from '../components/owner/DimensionManager'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('DimensionManager', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders existing dimensions', async () => {
    const bitvote = { bitvoteId: '1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [], dimensions: [{ dimensionId: 'd1', bitvoteId: '1', name: 'Quality', questionTemplate: 'Which is better: {{a}} or {{b}}?' }], createdAt: '', updatedAt: '' }
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<DimensionManager bitvoteId="1" />)
    await waitFor(() => {
      expect(screen.getByText('Quality')).toBeInTheDocument()
      expect(screen.getByText('Which is better: {{a}} or {{b}}?')).toBeInTheDocument()
    })
  })

  it('adds a new dimension', async () => {
    const user = userEvent.setup()
    const bitvote = { bitvoteId: '1', ownerId: 'u1', name: 'Test', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }
    const newDim = { dimensionId: 'd1', bitvoteId: '1', name: 'Speed', questionTemplate: 'Which is faster: {{a}} or {{b}}?' }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(bitvote), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(newDim), { status: 201, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...bitvote, dimensions: [newDim] }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<DimensionManager bitvoteId="1" />)
    await waitFor(() => expect(screen.getByPlaceholderText(/dimension name/i)).toBeInTheDocument())
    await user.type(screen.getByPlaceholderText(/dimension name/i), 'Speed')
    await user.type(screen.getByPlaceholderText(/question template/i), 'Which is faster: {{a}} or {{b}}?')
    await user.click(screen.getByRole('button', { name: /add/i }))
    await waitFor(() => { expect(screen.getByText('Speed')).toBeInTheDocument() })
  })
})
