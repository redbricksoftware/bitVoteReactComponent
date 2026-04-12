import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { Dimension, Bitvote } from '../types'

export function useDimensions(bitvoteId: string) {
  const { client, auth } = useBitVoteContext()
  const [dimensions, setDimensions] = useState<Dimension[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDimensions = useCallback(async () => {
    if (!auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<Bitvote>(`/v1/bitvotes/${bitvoteId}`)
      setDimensions(data.dimensions ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dimensions')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId, auth.isAuthenticated])

  useEffect(() => { fetchDimensions() }, [fetchDimensions])

  const addDimension = useCallback(async (name: string, questionTemplate: string) => {
    await client.post(`/v1/bitvotes/${bitvoteId}/dimensions`, { name, questionTemplate })
    await fetchDimensions()
  }, [client, bitvoteId, fetchDimensions])

  const updateDimension = useCallback(async (dimensionId: string, data: { name?: string; questionTemplate?: string }) => {
    await client.patch(`/v1/bitvotes/${bitvoteId}/dimensions/${dimensionId}`, data)
    await fetchDimensions()
  }, [client, bitvoteId, fetchDimensions])

  const removeDimension = useCallback(async (dimensionId: string) => {
    await client.delete(`/v1/bitvotes/${bitvoteId}/dimensions/${dimensionId}`)
    await fetchDimensions()
  }, [client, bitvoteId, fetchDimensions])

  return { dimensions, isLoading, error, addDimension, updateDimension, removeDimension, refetch: fetchDimensions }
}
