import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { ProgressEntry } from '../types'

export function useProgress(bitvoteId: string) {
  const { client, auth } = useBitVoteContext()
  const [progress, setProgress] = useState<ProgressEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProgress = useCallback(async () => {
    if (!auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<ProgressEntry[]>(`/v1/voting/${bitvoteId}/progress`)
      setProgress(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch progress')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId, auth.isAuthenticated])

  useEffect(() => { fetchProgress() }, [fetchProgress])

  const isComplete = progress.length > 0 && progress.every((p) => p.complete)

  return { progress, isComplete, isLoading, error, refetch: fetchProgress }
}
