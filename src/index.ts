import './styles.css'

// Provider
export { BitVoteProvider } from './context/BitVoteContext'

// Composed components
export { BitVoteOwner } from './components/composed/BitVoteOwner'
export { BitVoteVoter } from './components/composed/BitVoteVoter'

// Auth components
export { AuthGate } from './components/auth/AuthGate'
export { LoginForm } from './components/auth/LoginForm'
export { RegisterForm } from './components/auth/RegisterForm'

// Owner components
export { BitvoteList } from './components/owner/BitvoteList'
export { BitvoteEditor } from './components/owner/BitvoteEditor'
export { ItemManager } from './components/owner/ItemManager'
export { DimensionManager } from './components/owner/DimensionManager'

// Voter components
export { VotingBooth } from './components/voter/VotingBooth'
export { ProgressBar } from './components/voter/ProgressBar'

// Results components
export { ResultsList } from './components/results/ResultsList'
export { ResultsCards } from './components/results/ResultsCards'

// Hooks
export { useAuth } from './hooks/useAuth'
export { useBitvotes } from './hooks/useBitvotes'
export { useBitvoteDetail } from './hooks/useBitvoteDetail'
export { useItems } from './hooks/useItems'
export { useDimensions } from './hooks/useDimensions'
export { useVoting } from './hooks/useVoting'
export { useProgress } from './hooks/useProgress'
export { useResults } from './hooks/useResults'

// Types
export type {
  Bitvote,
  Item,
  Dimension,
  Comparison,
  UserRanking,
  VotingQuestion,
  ProgressEntry,
  ResultEntry,
  ComparisonResult,
  User,
  AuthTokens,
} from './types'
