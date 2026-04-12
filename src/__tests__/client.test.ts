import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ApiClient, ApiError, AuthError, NetworkError } from '../api/client'

describe('ApiClient', () => {
  let client: ApiClient

  beforeEach(() => {
    client = new ApiClient('https://api.test.com')
    vi.restoreAllMocks()
  })

  it('sends GET requests to the correct URL', async () => {
    const mockResponse = { data: 'test' }
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockResponse), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    const result = await client.get('/v1/bitvotes')

    expect(fetch).toHaveBeenCalledWith(
      'https://api.test.com/v1/bitvotes',
      expect.objectContaining({ method: 'GET' })
    )
    expect(result).toEqual(mockResponse)
  })

  it('sends POST requests with JSON body', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: '1' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    await client.post('/v1/auth/login', { email: 'a@b.com', password: 'pass' })

    expect(fetch).toHaveBeenCalledWith(
      'https://api.test.com/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: 'pass' }),
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    )
  })

  it('includes Authorization header when token is set', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )

    client.setAccessToken('my-jwt')
    await client.get('/v1/bitvotes')

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer my-jwt' }),
      })
    )
  })

  it('throws AuthError on 401', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 })
    )

    await expect(client.get('/v1/bitvotes')).rejects.toThrow(AuthError)
  })

  it('throws ApiError on 4xx/5xx', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Not found' }), { status: 404 })
    )

    await expect(client.get('/v1/bitvotes/bad-id')).rejects.toThrow(ApiError)
  })

  it('throws NetworkError on fetch failure', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(client.get('/v1/bitvotes')).rejects.toThrow(NetworkError)
  })

  it('sends PATCH requests with JSON body', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    )

    await client.patch('/v1/bitvotes/123', { name: 'updated' })

    expect(fetch).toHaveBeenCalledWith(
      'https://api.test.com/v1/bitvotes/123',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ name: 'updated' }),
      })
    )
  })

  it('sends DELETE requests', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(null, { status: 204 })
    )

    await client.delete('/v1/bitvotes/123')

    expect(fetch).toHaveBeenCalledWith(
      'https://api.test.com/v1/bitvotes/123',
      expect.objectContaining({ method: 'DELETE' })
    )
  })
})
