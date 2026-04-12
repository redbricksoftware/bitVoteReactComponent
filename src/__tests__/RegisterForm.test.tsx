import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from '../components/auth/RegisterForm'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com">{children}</BitVoteProvider>
}

describe('RegisterForm', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders email, password, and display name fields', () => {
    render(<RegisterForm />, { wrapper })
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
  })

  it('submits registration with form values', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ accessToken: 'a', refreshToken: 'r' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    render(<RegisterForm />, { wrapper })
    await user.type(screen.getByLabelText(/email/i), 'new@test.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.type(screen.getByLabelText(/display name/i), 'Test User')
    await user.click(screen.getByRole('button', { name: /register/i }))
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.test.com/v1/auth/register',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ email: 'new@test.com', password: 'password123', displayName: 'Test User' }) })
    )
  })
})
