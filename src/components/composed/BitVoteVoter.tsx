import React from 'react'
import { AuthGate } from '../auth/AuthGate'
import { VotingBooth } from '../voter/VotingBooth'
import { ProgressBar } from '../voter/ProgressBar'
import { ResultsCards } from '../results/ResultsCards'
import { useVoting } from '../../hooks/useVoting'
import { useProgress } from '../../hooks/useProgress'

interface BitVoteVoterProps { bitvoteId: string; className?: string }

function VoterContent({ bitvoteId, className }: BitVoteVoterProps) {
  const { question, isLoading } = useVoting(bitvoteId)
  const { isComplete } = useProgress(bitvoteId)
  const showResults = !isLoading && !question && isComplete

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-6 ${className ?? ''}`}>
      <VotingBooth bitvoteId={bitvoteId} />
      <ProgressBar bitvoteId={bitvoteId} />
      {showResults && <ResultsCards bitvoteId={bitvoteId} />}
    </div>
  )
}

export function BitVoteVoter({ bitvoteId, className }: BitVoteVoterProps) {
  return (
    <AuthGate>
      <VoterContent bitvoteId={bitvoteId} className={className} />
    </AuthGate>
  )
}
