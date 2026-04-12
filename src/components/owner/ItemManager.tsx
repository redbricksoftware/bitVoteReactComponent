import React, { useState } from 'react'
import { useItems } from '../../hooks/useItems'

interface ItemManagerProps { bitvoteId: string; className?: string }

export function ItemManager({ bitvoteId, className }: ItemManagerProps) {
  const { items, isLoading, error, addItem, removeItem } = useItems(bitvoteId)
  const [newName, setNewName] = useState('')

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    await addItem(newName.trim())
    setNewName('')
  }

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading items...</div>

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-3 ${className ?? ''}`}>
      <h3 className="bitvote-text-sm bitvote-font-semibold bitvote-text-gray-900">Items</h3>
      {error && <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-2 bitvote-text-sm bitvote-text-red-700">{error}</div>}
      <form onSubmit={handleAdd} className="bitvote-flex bitvote-gap-2">
        <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Item name" className="bitvote-flex-1 bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm" />
        <button type="submit" className="bitvote-rounded bitvote-bg-blue-600 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-blue-700">Add</button>
      </form>
      {items.length === 0 && <p className="bitvote-text-sm bitvote-text-gray-500">No items yet.</p>}
      <ul className="bitvote-flex bitvote-flex-col bitvote-gap-1">
        {items.map((item) => (
          <li key={item.itemId} className="bitvote-flex bitvote-items-center bitvote-justify-between bitvote-rounded bitvote-border bitvote-border-gray-200 bitvote-px-3 bitvote-py-2">
            <div>
              <span className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-900">{item.name}</span>
              {item.description && <span className="bitvote-ml-2 bitvote-text-xs bitvote-text-gray-500">{item.description}</span>}
            </div>
            <button onClick={() => removeItem(item.itemId)} className="bitvote-text-xs bitvote-text-red-600 hover:bitvote-text-red-800">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
