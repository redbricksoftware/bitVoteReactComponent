import { useState, useEffect, useCallback } from 'react'
import { useBitVoteContext } from '../context/BitVoteContext'
import type { VotingQuestion, ComparisonResult } from '../types'

interface AnswerPayload {
  dimensionId: string
  itemAId: string
  itemBId: string
  result: ComparisonResult
}

export function useVoting(bitvoteId: string) {
  const { client, auth } = useBitVoteContext()
  const [question, setQuestion] = useState<VotingQuestion | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchQuestion = useCallback(async () => {
    if (!auth.isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await client.get<VotingQuestion | null>(`/v1/voting/${bitvoteId}/question`)
      setQuestion(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch question')
    } finally {
      setIsLoading(false)
    }
  }, [client, bitvoteId, auth.isAuthenticated])

  useEffect(() => { fetchQuestion() }, [fetchQuestion])

  const submitAnswer = useCallback(async (answer: AnswerPayload) => {
    setError(null)
    try {
      await client.post(`/v1/voting/${bitvoteId}/answer`, answer)
      await fetchQuestion()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer')
    }
  }, [client, bitvoteId, fetchQuestion])

  return { question, isLoading, error, submitAnswer, refetch: fetchQuestion }
}
