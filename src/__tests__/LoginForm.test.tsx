import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '../components/auth/LoginForm'
import { BitVoteProvider } from '../context/BitVoteContext'
import React from 'react'

function wrapper({ children }: { children: React.ReactNode }) {
  return <BitVoteProvider apiUrl="https://api.test.com">{children}</BitVoteProvider>
}

describe('LoginForm', () => {
  beforeEach(() => { vi.restoreAllMocks() })

  it('renders email and password fields', () => {
    render(<LoginForm />, { wrapper })
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument()
  })

  it('submits login with form values', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ accessToken: 'a', refreshToken: 'r' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )
    render(<LoginForm />, { wrapper })
    await user.type(screen.getByLabelText(/email/i), 'test@test.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.test.com/v1/auth/login',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ email: 'test@test.com', password: 'password123' }) })
    )
  })
})
