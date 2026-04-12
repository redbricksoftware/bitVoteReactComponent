import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthGate } from '../components/auth/AuthGate'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

describe('AuthGate', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('shows login/register tabs when not authenticated', () => {
    render(<BitVoteProvider apiUrl="https://api.test.com"><AuthGate><div>Protected content</div></AuthGate></BitVoteProvider>)
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /log in/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /register/i })).toBeInTheDocument()
  })

  it('shows children when authenticated via token prop', () => {
    render(<BitVoteProvider apiUrl="https://api.test.com" token="my-jwt"><AuthGate><div>Protected content</div></AuthGate></BitVoteProvider>)
    expect(screen.getByText('Protected content')).toBeInTheDocument()
  })

  it('switches between login and register tabs', async () => {
    const user = userEvent.setup()
    render(<BitVoteProvider apiUrl="https://api.test.com"><AuthGate><div>Protected</div></AuthGate></BitVoteProvider>)
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /register/i }))
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
  })
})
