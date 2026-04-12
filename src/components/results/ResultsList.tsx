import React from 'react'
import { useResults } from '../../hooks/useResults'
import type { ResultEntry } from '../../types'

interface ResultsListProps { bitvoteId: string; className?: string }

function groupByDimension(results: ResultEntry[]): Map<string, ResultEntry[]> {
  const map = new Map<string, ResultEntry[]>()
  for (const r of results) {
    if (!map.has(r.dimensionId)) map.set(r.dimensionId, [])
    map.get(r.dimensionId)!.push(r)
  }
  for (const entries of map.values()) entries.sort((a, b) => a.meanRank - b.meanRank)
  return map
}

export function ResultsList({ bitvoteId, className }: ResultsListProps) {
  const { results, isLoading, error } = useResults(bitvoteId)

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading results...</div>
  if (error) return <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>
  if (results.length === 0) return <p className="bitvote-text-sm bitvote-text-gray-500">No results yet.</p>

  const grouped = groupByDimension(results)

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-6 ${className ?? ''}`}>
      {Array.from(grouped.entries()).map(([dimId, entries]) => (
        <div key={dimId}>
          <h3 className="bitvote-mb-2 bitvote-text-sm bitvote-font-semibold bitvote-text-gray-900">{entries[0].dimensionName}</h3>
          <ol className="bitvote-flex bitvote-flex-col bitvote-gap-1">
            {entries.map((entry, idx) => (
              <li key={entry.itemId} className="bitvote-flex bitvote-items-center bitvote-justify-between bitvote-rounded bitvote-border bitvote-border-gray-200 bitvote-px-3 bitvote-py-2">
                <div className="bitvote-flex bitvote-items-center bitvote-gap-3">
                  <span className="bitvote-text-sm bitvote-font-bold bitvote-text-gray-400">#{idx + 1}</span>
                  <span className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-900">{entry.itemName}</span>
                </div>
                <span className="bitvote-text-xs bitvote-text-gray-500">avg rank: {entry.meanRank.toFixed(1)}</span>
              </li>
            ))}
          </ol>
          <p className="bitvote-mt-1 bitvote-text-xs bitvote-text-gray-400">{entries[0].totalUsers} voters</p>
        </div>
      ))}
    </div>
  )
}
