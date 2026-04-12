import React from 'react'
import { render, type RenderOptions } from '@testing-library/react'
import { BitVoteProvider } from '../context/BitVoteContext'
import { vi } from 'vitest'

export function renderWithProvider(
  ui: React.ReactElement,
  options?: RenderOptions & { apiUrl?: string; token?: string }
) {
  const { apiUrl = 'https://api.test.com', token, ...renderOptions } = options ?? {}

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <BitVoteProvider apiUrl={apiUrl} token={token}>
        {children}
      </BitVoteProvider>
    )
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions })
}

export function mockFetchResponse(body: unknown, status = 200) {
  return vi.spyOn(global, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

export function mockFetchSequence(responses: Array<{ body: unknown; status?: number }>) {
  const spy = vi.spyOn(global, 'fetch')
  for (const { body, status = 200 } of responses) {
    spy.mockResolvedValueOnce(
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      })
    )
  }
  return spy
}
