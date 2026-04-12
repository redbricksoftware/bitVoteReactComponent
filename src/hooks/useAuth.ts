import { useBitVoteContext } from '../context/BitVoteContext'

export function useAuth() {
  const { auth, login, register, logout } = useBitVoteContext()

  return {
    user: auth.user,
    token: auth.token,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    error: auth.error,
    login,
    register,
    logout,
  }
}
