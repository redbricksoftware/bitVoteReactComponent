import React from 'react'
import { render, type RenderOptions } from '@testing-library/react'
import { vi } from 'vitest'

// BitVoteProvider will be created in Task 3. For now export helper functions
// that don't depend on it.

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
