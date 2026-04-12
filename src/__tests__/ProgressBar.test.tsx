import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { ProgressBar } from '../components/voter/ProgressBar'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function renderInProvider(ui: React.ReactElement) {
  return render(<BitVoteProvider apiUrl="https://api.test.com" token="test-token">{ui}</BitVoteProvider>)
}

describe('ProgressBar', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders progress for each dimension', async () => {
    const progress = [
      { dimensionId: 'd1', dimensionName: 'Quality', answered: 2, total: 6, complete: false },
      { dimensionId: 'd2', dimensionName: 'Speed', answered: 6, total: 6, complete: true },
    ]
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(progress), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    renderInProvider(<ProgressBar bitvoteId="bv1" />)
    await waitFor(() => {
      expect(screen.getByText('Quality')).toBeInTheDocument()
      expect(screen.getByText('2 / 6')).toBeInTheDocument()
      expect(screen.getByText('Speed')).toBeInTheDocument()
      expect(screen.getByText('6 / 6')).toBeInTheDocument()
    })
  })
})
