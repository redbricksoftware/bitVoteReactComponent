import React, { useState, useEffect, useRef } from 'react'
import { useBitvoteDetail } from '../../hooks/useBitvoteDetail'
import { useBitVoteContext } from '../../context/BitVoteContext'

interface BitvoteEditorProps { bitvoteId: string; className?: string }

export function BitvoteEditor({ bitvoteId, className }: BitvoteEditorProps) {
  const { client } = useBitVoteContext()
  const { bitvote, isLoading, error, refetch } = useBitvoteDetail(bitvoteId)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (bitvote) { setName(bitvote.name); setDescription(bitvote.description ?? '') }
  }, [bitvote])

  const handleSave = async () => {
    await client.patch(`/v1/bitvotes/${bitvoteId}`, { name, description: description || undefined })
    await refetch()
  }

  const toggleVoting = async () => {
    await client.patch(`/v1/bitvotes/${bitvoteId}`, { votingOpen: !bitvote?.votingOpen })
    await refetch()
  }

  if (isLoading) return <div className="bitvote-text-sm bitvote-text-gray-500">Loading...</div>
  if (error) return <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>
  if (!bitvote) return null

  const [copied, setCopied] = useState(false)
  const copyTimeout = useRef<ReturnType<typeof setTimeout>>()

  const handleCopyId = () => {
    navigator.clipboard.writeText(bitvoteId)
    setCopied(true)
    clearTimeout(copyTimeout.current)
    copyTimeout.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`bitvote-flex bitvote-flex-col bitvote-gap-4 ${className ?? ''}`}>
      <div className="bitvote-flex bitvote-items-center bitvote-gap-2 bitvote-rounded bitvote-bg-gray-50 bitvote-px-3 bitvote-py-2">
        <span className="bitvote-text-xs bitvote-font-medium bitvote-text-gray-500">ID:</span>
        <code className="bitvote-text-xs bitvote-font-mono bitvote-text-gray-700">{bitvoteId}</code>
        <button onClick={handleCopyId} className={`bitvote-rounded bitvote-px-2 bitvote-py-0.5 bitvote-text-xs ${copied ? 'bitvote-bg-green-100 bitvote-text-green-700' : 'bitvote-bg-gray-200 bitvote-text-gray-600 hover:bitvote-bg-gray-300'}`}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="bitvote-flex bitvote-flex-col bitvote-gap-3">
        <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
          <label htmlFor="bitvote-edit-name" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Name</label>
          <input id="bitvote-edit-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm" />
        </div>
        <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
          <label htmlFor="bitvote-edit-desc" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Description</label>
          <input id="bitvote-edit-desc" type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm" />
        </div>
        <div className="bitvote-flex bitvote-gap-2">
          <button onClick={handleSave} className="bitvote-rounded bitvote-bg-blue-600 bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-blue-700">Save</button>
          <button onClick={toggleVoting} className={`bitvote-rounded bitvote-px-3 bitvote-py-1.5 bitvote-text-sm bitvote-font-medium bitvote-text-white ${bitvote.votingOpen ? 'bitvote-bg-red-600 hover:bitvote-bg-red-700' : 'bitvote-bg-green-600 hover:bitvote-bg-green-700'}`}>
            {bitvote.votingOpen ? 'Close Voting' : 'Open Voting'}
          </button>
        </div>
      </div>
    </div>
  )
}
