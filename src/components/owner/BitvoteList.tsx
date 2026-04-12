import React, { useState } from 'react'
import { useBitvotes } from '../../hooks/useBitvotes'

interface BitvoteListProps { onSelect: (bitvoteId: string) => void; className?: string }

export function BitvoteList({ onSelect, className }: BitvoteListProps) {
  const { bitvotes, isLoading, error, create, remove } = useBitvotes()
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await create(newName, newDescription || undefined)
    setNewName('')
    setNewDescription('')
    setShowCreate(false)
  }

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading...</div>

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-4 ${className ?? ''}`}>
      {error && <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>}
      <div className="bitvote-flex bitvote-items-center bitvote-justify-between">
        <h2 className="bitvote-text-lg bitvote-font-semibold bitvote-text-gray-900">Your Bitvotes</h2>
        <button onClick={() => setShowCreate(!showCreate)} className="bitvote-rounded bitvote-bg-blue-600 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-blue-700">
          {showCreate ? 'Cancel' : 'Create'}
        </button>
      </div>
      {showCreate && (
        <form onSubmit={handleCreate} className="bitvote-flex bitvote-flex-col bitvote-gap-3 bitvote-rounded bitvote-border bitvote-border-gray-200 bitvote-p-4">
          <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
            <label htmlFor="bitvote-create-name" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Name</label>
            <input id="bitvote-create-name" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm" />
          </div>
          <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
            <label htmlFor="bitvote-create-desc" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Description</label>
            <input id="bitvote-create-desc" type="text" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm" />
          </div>
          <button type="submit" className="bitvote-rounded bitvote-bg-green-600 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-green-700">Save</button>
        </form>
      )}
      {bitvotes.length === 0 && !showCreate && <p className="bitvote-text-sm bitvote-text-gray-500">No bitvotes yet. Create one to get started.</p>}
      <ul className="bitvote-flex bitvote-flex-col bitvote-gap-2">
        {bitvotes.map((bv) => (
          <li key={bv.bitvoteId} className="bitvote-flex bitvote-items-center bitvote-justify-between bitvote-rounded bitvote-border bitvote-border-gray-200 bitvote-p-3 hover:bitvote-bg-gray-50">
            <button onClick={() => onSelect(bv.bitvoteId)} className="bitvote-flex-1 bitvote-text-left">
              <span className="bitvote-font-medium bitvote-text-gray-900">{bv.name}</span>
              {bv.description && <span className="bitvote-ml-2 bitvote-text-sm bitvote-text-gray-500">{bv.description}</span>}
              {bv.votingOpen && <span className="bitvote-ml-2 bitvote-rounded bitvote-bg-green-100 bitvote-px-2 bitvote-py-0.5 bitvote-text-xs bitvote-text-green-700">Open</span>}
            </button>
            <button onClick={(e) => { e.stopPropagation(); remove(bv.bitvoteId) }} className="bitvote-ml-2 bitvote-text-sm bitvote-text-red-600 hover:bitvote-text-red-800">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
