import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { Bitvote } from '../types'

export function useBitvotes() {
  const { client, auth } = useBitVoteContext()
  const [bitvotes, setBitvotes] = useState<Bitvote[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBitvotes = useCallback(async () => {
    if (!auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<Bitvote[]>('/v1/bitvotes')
      setBitvotes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bitvotes')
    } finally {
      setIsLoading(false)
    }
  }, [client, auth.isAuthenticated])

  useEffect(() => { fetchBitvotes() }, [fetchBitvotes])

  const create = useCallback(async (name: string, description?: string) => {
    await client.post('/v1/bitvotes', { name, description })
    await fetchBitvotes()
  }, [client, fetchBitvotes])

  const update = useCallback(async (id: string, data: { name?: string; description?: string; votingOpen?: boolean }) => {
    await client.patch(`/v1/bitvotes/${id}`, data)
    await fetchBitvotes()
  }, [client, fetchBitvotes])

  const remove = useCallback(async (id: string) => {
    await client.delete(`/v1/bitvotes/${id}`)
    await fetchBitvotes()
  }, [client, fetchBitvotes])

  return { bitvotes, isLoading, error, create, update, remove, refetch: fetchBitvotes }
}
