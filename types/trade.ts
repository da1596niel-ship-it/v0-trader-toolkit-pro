export interface Trade {
  id: string
  pair: string
  direction: 'BUY' | 'SELL'
  entry: number
  exit: number
  pnl: number
  rr?: number
  tradeReadyScore?: number
  itmScore?: number
  itmClassification?: 'high_probability' | 'developing' | 'no_edge'
  marketPressure?: 'bullish' | 'bearish' | 'neutral'
  createdAt: string
}

export interface ITMChecklist {
  liquiditySweep: boolean      // 25%
  weakBreakout: boolean        // 20% (trap confirmation)
  inducementCandle: boolean    // 20% (structure quality)
  volumeExpansion: boolean     // 15% (volume behavior)
  sessionAligned: boolean      // 10%
  confirmationCandle: boolean  // 10%
}

export interface ITMScore {
  score: number
  classification: 'high_probability' | 'developing' | 'no_edge'
  classificationLabel: string
  subtitle: string
  marketPressure: 'bullish' | 'bearish' | 'neutral'
  checklist: ITMChecklist
}

export interface ITMHistory {
  id: string
  score: number
  classification: 'high_probability' | 'developing' | 'no_edge'
  marketPressure: 'bullish' | 'bearish' | 'neutral'
  checklist: ITMChecklist
  createdAt: string
}

export interface TradeReadyChecklist {
  liquiditySweep: boolean
  structureConfirmed: boolean
  sessionAligned: boolean
  riskAcceptable: boolean
}

export interface TradeStats {
  totalTrades: number
  wins: number
  losses: number
  winRate: number
  totalPnl: number
  bestPair?: string
  worstPair?: string
  averageRR?: number
  averageProfit?: number
  averageLoss?: number
  profitFactor?: number
  largestWin?: number
  largestLoss?: number
  winStreak?: number
  lossStreak?: number
  pairPerformance: Record<string, { wins: number; losses: number; pnl: number }>
}

export interface TradeInsight {
  id: string
  type: 'positive' | 'negative' | 'neutral'
  message: string
  icon: 'trophy' | 'alert' | 'trend' | 'target' | 'clock'
}
