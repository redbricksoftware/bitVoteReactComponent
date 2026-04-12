import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'

interface AuthGateProps { children: React.ReactNode; className?: string }

export function AuthGate({ children, className }: AuthGateProps) {
  const { isAuthenticated } = useAuth()
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')

  if (isAuthenticated) return <>{children}</>

  return (
    <div className={`bitvote-mx-auto bitvote-max-w-md bitvote-p-6 ${className ?? ''}`}>
      <div className="bitvote-mb-6 bitvote-flex bitvote-border-b bitvote-border-gray-200" role="tablist">
        <button role="tab" aria-selected={activeTab === 'login'} onClick={() => setActiveTab('login')}
          className={`bitvote-flex-1 bitvote-py-2 bitvote-text-center bitvote-text-sm bitvote-font-medium ${activeTab === 'login' ? 'bitvote-border-b-2 bitvote-border-blue-600 bitvote-text-blue-600' : 'bitvote-text-gray-500 hover:bitvote-text-gray-700'}`}>
          Log in
        </button>
        <button role="tab" aria-selected={activeTab === 'register'} onClick={() => setActiveTab('register')}
          className={`bitvote-flex-1 bitvote-py-2 bitvote-text-center bitvote-text-sm bitvote-font-medium ${activeTab === 'register' ? 'bitvote-border-b-2 bitvote-border-blue-600 bitvote-text-blue-600' : 'bitvote-text-gray-500 hover:bitvote-text-gray-700'}`}>
          Register
        </button>
      </div>
      {activeTab === 'login' ? <LoginForm /> : <RegisterForm />}
    </div>
  )
}
