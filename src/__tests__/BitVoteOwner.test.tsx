import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BitVoteOwner } from '../components/composed/BitVoteOwner'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

describe('BitVoteOwner', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('shows auth gate when not authenticated', () => {
    render(<BitVoteProvider apiUrl="https://api.test.com"><BitVoteOwner /></BitVoteProvider>)
    expect(screen.getByRole('tab', { name: /log in/i })).toBeInTheDocument()
  })

  it('shows bitvote list when authenticated', async () => {
    const bitvotes = [{ bitvoteId: '1', name: 'My Vote', ownerId: 'u1', description: null, votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(bitvotes), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token"><BitVoteOwner /></BitVoteProvider>)
    await waitFor(() => { expect(screen.getByText('My Vote')).toBeInTheDocument() })
  })

  it('shows editor when a bitvote is selected', async () => {
    const user = userEvent.setup()
    const bitvotes = [{ bitvoteId: '1', name: 'My Vote', ownerId: 'u1', description: 'desc', votingOpen: false, items: [], dimensions: [], createdAt: '', updatedAt: '' }]
    const detail = { ...bitvotes[0], items: [], dimensions: [] }
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(bitvotes), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(detail), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(detail), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(detail), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token"><BitVoteOwner /></BitVoteProvider>)
    await waitFor(() => expect(screen.getByText('My Vote')).toBeInTheDocument())
    await user.click(screen.getByText('My Vote'))
    await waitFor(() => { expect(screen.getByDisplayValue('My Vote')).toBeInTheDocument() })
  })
})
