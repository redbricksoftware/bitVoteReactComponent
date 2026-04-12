import React, { useState } from 'react'
import { useDimensions } from '../../hooks/useDimensions'

interface DimensionManagerProps { bitvoteId: string; className?: string }

export function DimensionManager({ bitvoteId, className }: DimensionManagerProps) {
  const { dimensions, isLoading, error, addDimension, removeDimension } = useDimensions(bitvoteId)
  const [newName, setNewName] = useState('')
  const [newTemplate, setNewTemplate] = useState('')

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newTemplate.trim()) return
    await addDimension(newName.trim(), newTemplate.trim())
    setNewName('')
    setNewTemplate('')
  }

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading dimensions...</div>

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-3 ${className ?? ''}`}>
      <h3 className="bitvote-text-sm bitvote-font-semibold bitvote-text-gray-900">Dimensions</h3>
      {error && <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-2 bitvote-text-sm bitvote-text-red-700">{error}</div>}
      <form onSubmit={handleAdd} className="bitvote-flex bitvote-flex-col bitvote-gap-2">
        <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Dimension name" className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm" />
        <input type="text" value={newTemplate} onChange={(e) => setNewTemplate(e.target.value)} placeholder="Question template (use {{a}} and {{b}})" className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm" />
        {newTemplate && <p className="bitvote-text-xs bitvote-text-gray-500">Preview: {newTemplate.replace('{{a}}', 'Item A').replace('{{b}}', 'Item B')}</p>}
        <button type="submit" className="bitvote-self-start bitvote-rounded bitvote-bg-blue-600 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-blue-700">Add</button>
      </form>
      {dimensions.length === 0 && <p className="bitvote-text-sm bitvote-text-gray-500">No dimensions yet.</p>}
      <ul className="bitvote-flex bitvote-flex-col bitvote-gap-1">
        {dimensions.map((dim) => (
          <li key={dim.dimensionId} className="bitvote-flex bitvote-items-center bitvote-justify-between bitvote-rounded bitvote-border bitvote-border-gray-200 bitvote-px-3 bitvote-py-2">
            <div className="bitvote-flex bitvote-flex-col">
              <span className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-900">{dim.name}</span>
              <span className="bitvote-text-xs bitvote-text-gray-500">{dim.questionTemplate}</span>
            </div>
            <button onClick={() => removeDimension(dim.dimensionId)} className="bitvote-text-xs bitvote-text-red-600 hover:bitvote-text-red-800">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
