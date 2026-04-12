import React from 'react'
import { useVoting } from '../../hooks/useVoting'

interface VotingBoothProps { bitvoteId: string; className?: string }

export function VotingBooth({ bitvoteId, className }: VotingBoothProps) {
  const { question, isLoading, error, submitAnswer } = useVoting(bitvoteId)

  const handleChoice = async (choice: 'A_BETTER' | 'B_BETTER') => {
    if (!question) return
    await submitAnswer({ dimensionId: question.dimensionId, itemAId: question.itemA.itemId, itemBId: question.itemB.itemId, result: choice })
  }

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading...</div>
  if (error) return <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>

  if (!question) {
    return (
      <div className={`bitvote-rounded bitvote-bg-green-50 bitvote-p-6 bitvote-text-center ${className ?? ''}`}>
        <p className="bitvote-text-lg bitvote-font-medium bitvote-text-green-800">Voting Complete!</p>
        <p className="bitvote-mt-1 bitvote-text-sm bitvote-text-green-600">You've answered all comparison questions.</p>
      </div>
    )
  }

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-items-center bitvote-gap-6 ${className ?? ''}`}>
      <div className="bitvote-text-center">
        <p className="bitvote-text-xs bitvote-font-medium bitvote-uppercase bitvote-tracking-wide bitvote-text-gray-500">{question.dimensionName}</p>
        <p className="bitvote-mt-2 bitvote-text-lg bitvote-font-medium bitvote-text-gray-900">{question.questionText}</p>
      </div>
      <div className="bitvote-flex bitvote-w-full bitvote-gap-4">
        <button onClick={() => handleChoice('A_BETTER')} className="bitvote-flex-1 bitvote-rounded-lg bitvote-border-2 bitvote-border-gray-200 bitvote-p-6 bitvote-text-center bitvote-transition hover:bitvote-border-blue-500 hover:bitvote-bg-blue-50">
          <span className="bitvote-text-lg bitvote-font-semibold bitvote-text-gray-900">{question.itemA.name}</span>
        </button>
        <button onClick={() => handleChoice('B_BETTER')} className="bitvote-flex-1 bitvote-rounded-lg bitvote-border-2 bitvote-border-gray-200 bitvote-p-6 bitvote-text-center bitvote-transition hover:bitvote-border-blue-500 hover:bitvote-bg-blue-50">
          <span className="bitvote-text-lg bitvote-font-semibold bitvote-text-gray-900">{question.itemB.name}</span>
        </button>
      </div>
    </div>
  )
}
