import React from 'react'
import { useProgress } from '../../hooks/useProgress'

interface ProgressBarProps { bitvoteId: string; className?: string }

export function ProgressBar({ bitvoteId, className }: ProgressBarProps) {
  const { progress, isLoading, error } = useProgress(bitvoteId)

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading progress...</div>
  if (error) return <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-2 bitvote-text-sm bitvote-text-red-700">{error}</div>
  if (progress.length === 0) return null

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-3 ${className ?? ''}`}>
      {progress.map((p) => {
        const pct = p.total > 0 ? (p.answered / p.total) * 100 : 0
        return (
          <div key={p.dimensionId} className="bitvote-flex bitvote-flex-col bitvote-gap-1">
            <div className="bitvote-flex bitvote-items-center bitvote-justify-between">
              <span className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">{p.dimensionName}</span>
              <span className="bitvote-text-xs bitvote-text-gray-500">{p.answered} / {p.total}</span>
            </div>
            <div className="bitvote-h-2 bitvote-w-full bitvote-overflow-hidden bitvote-rounded-full bitvote-bg-gray-200">
              <div className={`bitvote-h-full bitvote-rounded-full bitvote-transition-all ${p.complete ? 'bitvote-bg-green-500' : 'bitvote-bg-blue-500'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
