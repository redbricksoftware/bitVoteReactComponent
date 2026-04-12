import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { Bitvote, Item, Dimension } from '../types'

export function useBitvoteDetail(bitvoteId: string | null) {
  const { client, auth } = useBitVoteContext()
  const [bitvote, setBitvote] = useState<Bitvote | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [dimensions, setDimensions] = useState<Dimension[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDetail = useCallback(async () => {
    if (!bitvoteId || !auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<Bitvote>(`/v1/bitvotes/${bitvoteId}`)
      setBitvote(data)
      setItems(data.items ?? [])
      setDimensions(data.dimensions ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bitvote')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId, auth.isAuthenticated])

  useEffect(() => { fetchDetail() }, [fetchDetail])

  return { bitvote, items, dimensions, isLoading, error, refetch: fetchDetail }
}
