import React, { useState } from 'react'
import { useResults } from '../../hooks/useResults'
import type { ResultEntry } from '../../types'

interface ResultsCardsProps { bitvoteId: string; className?: string }

function groupByDimension(results: ResultEntry[]): Map<string, ResultEntry[]> {
  const map = new Map<string, ResultEntry[]>()
  for (const r of results) {
    if (!map.has(r.dimensionId)) map.set(r.dimensionId, [])
    map.get(r.dimensionId)!.push(r)
  }
  for (const entries of map.values()) entries.sort((a, b) => a.meanRank - b.meanRank)
  return map
}

export function ResultsCards({ bitvoteId, className }: ResultsCardsProps) {
  const { results, isLoading, error } = useResults(bitvoteId)
  const [activeDimension, setActiveDimension] = useState<string | null>(null)

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading results...</div>
  if (error) return <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>
  if (results.length === 0) return <p className="bitvote-text-sm bitvote-text-gray-500">No results yet.</p>

  const grouped = groupByDimension(results)
  const dimensionIds = Array.from(grouped.keys())
  const currentDim = activeDimension ?? dimensionIds[0]
  const entries = grouped.get(currentDim) ?? []
  const maxRank = Math.max(...entries.map((e) => e.meanRank), 1)

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-4 ${className ?? ''}`}>
      {dimensionIds.length > 1 && (
        <div className="bitvote-flex bitvote-border-b bitvote-border-gray-200" role="tablist">
          {dimensionIds.map((dimId) => {
            const dimName = grouped.get(dimId)![0].dimensionName
            return (
              <button key={dimId} role="tab" aria-selected={currentDim === dimId} onClick={() => setActiveDimension(dimId)}
                className={`bitvote-px-4 bitvote-py-2 bitvote-text-sm bitvote-font-medium ${currentDim === dimId ? 'bitvote-border-b-2 bitvote-border-blue-600 bitvote-text-blue-600' : 'bitvote-text-gray-500 hover:bitvote-text-gray-700'}`}>
                {dimName}
              </button>
            )
          })}
        </div>
      )}
      <div className="bitvote-flex bitvote-flex-col bitvote-gap-3">
        {entries.map((entry, idx) => {
          const scorePct = maxRank > 0 ? ((maxRank - entry.meanRank + 1) / maxRank) * 100 : 0
          return (
            <div key={entry.itemId} className="bitvote-rounded-lg bitvote-border bitvote-border-gray-200 bitvote-p-4">
              <div className="bitvote-flex bitvote-items-center bitvote-justify-between">
                <div className="bitvote-flex bitvote-items-center bitvote-gap-3">
                  <span className={`bitvote-flex bitvote-h-8 bitvote-w-8 bitvote-items-center bitvote-justify-center bitvote-rounded-full bitvote-text-sm bitvote-font-bold ${idx === 0 ? 'bitvote-bg-yellow-100 bitvote-text-yellow-800' : 'bitvote-bg-gray-100 bitvote-text-gray-600'}`}>{idx + 1}</span>
                  <span className="bitvote-text-base bitvote-font-semibold bitvote-text-gray-900">{entry.itemName}</span>
                </div>
                <div className="bitvote-text-right">
                  <span className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-900">{entry.meanRank.toFixed(1)}</span>
                  <span className="bitvote-ml-1 bitvote-text-xs bitvote-text-gray-400">avg rank</span>
                </div>
              </div>
              <div className="bitvote-mt-3 bitvote-h-2 bitvote-w-full bitvote-overflow-hidden bitvote-rounded-full bitvote-bg-gray-100">
                <div className="bitvote-h-full bitvote-rounded-full bitvote-bg-blue-500 bitvote-transition-all" style={{ width: `${Math.max(scorePct, 5)}%` }} />
              </div>
              <div className="bitvote-mt-2 bitvote-flex bitvote-justify-between bitvote-text-xs bitvote-text-gray-400">
                <span>deviation: {entry.deviation.toFixed(2)}</span>
                <span>{entry.totalUsers} voters</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
