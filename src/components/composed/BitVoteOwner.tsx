import React, { useState } from 'react'
import { AuthGate } from '../auth/AuthGate'
import { BitvoteList } from '../owner/BitvoteList'
import { BitvoteEditor } from '../owner/BitvoteEditor'
import { ItemManager } from '../owner/ItemManager'
import { DimensionManager } from '../owner/DimensionManager'
import { ResultsCards } from '../results/ResultsCards'

interface BitVoteOwnerProps { className?: string }

export function BitVoteOwner({ className }: BitVoteOwnerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <AuthGate>
      <div className={`bitvote-flex bitvote-flex-col bitvote-gap-6 ${className ?? ''}`}>
        {!selectedId ? (
          <BitvoteList onSelect={setSelectedId} />
        ) : (
          <>
            <button onClick={() => setSelectedId(null)} className="bitvote-self-start bitvote-text-sm bitvote-text-blue-600 hover:bitvote-text-blue-800">&larr; Back to list</button>
            <BitvoteEditor bitvoteId={selectedId} />
            <ItemManager bitvoteId={selectedId} />
            <DimensionManager bitvoteId={selectedId} />
            <ResultsCards bitvoteId={selectedId} />
          </>
        )}
      </div>
    </AuthGate>
  )
}
