export interface User {
  userId: string
  email: string
  displayName: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface Bitvote {
  bitvoteId: string
  ownerId: string
  name: string
  description: string | null
  votingOpen: boolean
  items: Item[]
  dimensions: Dimension[]
  createdAt: string
  updatedAt: string
}

export interface Item {
  itemId: string
  bitvoteId: string
  name: string
  description: string | null
  sortOrder: number
}

export interface Dimension {
  dimensionId: string
  bitvoteId: string
  name: string
  questionTemplate: string
}

export interface Comparison {
  comparisonId: string
  userId: string
  bitvoteId: string
  dimensionId: string
  itemAId: string
  itemBId: string
  result: 'A_BETTER' | 'B_BETTER'
  inferred: boolean
  createdAt: string
}

export interface UserRanking {
  userRankingId: string
  userId: string
  bitvoteId: string
  dimensionId: string
  itemId: string
  rank: number
  complete: boolean
  updatedAt: string
}

export interface VotingQuestion {
  dimensionId: string
  dimensionName: string
  questionText: string
  itemA: { itemId: string; name: string }
  itemB: { itemId: string; name: string }
}

export interface ProgressEntry {
  dimensionId: string
  dimensionName: string
  answered: number
  total: number
  complete: boolean
}

export interface ResultEntry {
  dimensionId: string
  dimensionName: string
  itemId: string
  itemName: string
  meanRank: number
  deviation: number
  totalUsers: number
}

export type ComparisonResult = 'A_BETTER' | 'B_BETTER'
