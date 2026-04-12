import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { Item, Bitvote } from '../types'

export function useItems(bitvoteId: string) {
  const { client, auth } = useBitVoteContext()
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchItems = useCallback(async () => {
    if (!auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<Bitvote>(`/v1/bitvotes/${bitvoteId}`)
      setItems(data.items ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch items')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId, auth.isAuthenticated])

  useEffect(() => { fetchItems() }, [fetchItems])

  const addItem = useCallback(async (name: string, description?: string) => {
    await client.post(`/v1/bitvotes/${bitvoteId}/items`, { name, description })
    await fetchItems()
  }, [client, bitvoteId, fetchItems])

  const updateItem = useCallback(async (itemId: string, data: { name?: string; description?: string; sortOrder?: number }) => {
    await client.patch(`/v1/bitvotes/${bitvoteId}/items/${itemId}`, data)
    await fetchItems()
  }, [client, bitvoteId, fetchItems])

  const removeItem = useCallback(async (itemId: string) => {
    await client.delete(`/v1/bitvotes/${bitvoteId}/items/${itemId}`)
    await fetchItems()
  }, [client, bitvoteId, fetchItems])

  return { items, isLoading, error, addItem, updateItem, removeItem, refetch: fetchItems }
}
