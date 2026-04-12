import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { ResultEntry } from '../types'

export function useResults(bitvoteId: string) {
  const { client } = useBitVoteContext()
  const [results, setResults] = useState<ResultEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchResults = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<ResultEntry[]>(`/v1/voting/${bitvoteId}/results`)
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch results')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId])

  useEffect(() => { fetchResults() }, [fetchResults])

  return { results, isLoading, error, refetch: fetchResults }
}
