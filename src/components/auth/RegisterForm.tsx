import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'

interface RegisterFormProps { className?: string }

export function RegisterForm({ className }: RegisterFormProps) {
  const { register, isLoading, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await register(email, password, displayName)
  }

  return (
    <form onSubmit={handleSubmit} className={`bitvote-flex bitvote-flex-col bitvote-gap-4 ${className ?? ''}`}>
      {error && <div className="bitvote-rounded bitvote-bg-red-50 bitvote-p-3 bitvote-text-sm bitvote-text-red-700">{error}</div>}
      <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
        <label htmlFor="bitvote-register-name" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Display Name</label>
        <input id="bitvote-register-name" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm focus:bitvote-outline-none focus:bitvote-ring-2 focus:bitvote-ring-blue-500" />
      </div>
      <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
        <label htmlFor="bitvote-register-email" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Email</label>
        <input id="bitvote-register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm focus:bitvote-outline-none focus:bitvote-ring-2 focus:bitvote-ring-blue-500" />
      </div>
      <div className="bitvote-flex bitvote-flex-col bitvote-gap-1">
        <label htmlFor="bitvote-register-password" className="bitvote-text-sm bitvote-font-medium bitvote-text-gray-700">Password</label>
        <input id="bitvote-register-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="bitvote-rounded bitvote-border bitvote-border-gray-300 bitvote-px-3 bitvote-py-2 bitvote-text-sm focus:bitvote-outline-none focus:bitvote-ring-2 focus:bitvote-ring-blue-500" />
      </div>
      <button type="submit" disabled={isLoading} className="bitvote-rounded bitvote-bg-blue-600 bitvote-px-4 bitvote-py-2 bitvote-text-sm bitvote-font-medium bitvote-text-white hover:bitvote-bg-blue-700 disabled:bitvote-opacity-50">
        {isLoading ? 'Registering...' : 'Register'}
      </button>
    </form>
  )
}
