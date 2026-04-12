import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BitvoteList } from '../components/owner/BitvoteList'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('BitvoteList', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders a list of bitvotes', async () => {
    const bitvotes = [
      { bitvoteId: '1', name: 'Vote A', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' },
      { bitvoteId: '2', name: 'Vote B', ownerId: 'u1', description: 'A description', votingOpen: true, items: [], dimensions: [], createdAt: '', updatedAt: '' },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(bitvotes), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<BitvoteList onSelect={() => {}} />)
    await waitFor(() => {
      expect(screen.getByText('Vote A')).toBeInTheDocument()
      expect(screen.getByText('Vote B')).toBeInTheDocument()
    })
  })

  it('calls onSelect when a bitvote is clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify([{ bitvoteId: '1', name: 'Vote A', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }]), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<BitvoteList onSelect={onSelect} />)
    await waitFor(() => expect(screen.getByText('Vote A')).toBeInTheDocument())
    await user.click(screen.getByText('Vote A'))
    expect(onSelect).toHaveBeenCalledWith('1')
  })
})
