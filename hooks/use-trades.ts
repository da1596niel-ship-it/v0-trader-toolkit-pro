'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Trade, TradeStats, TradeInsight } from '@/types/trade'

const STORAGE_KEY = 'trader-toolkit-trades'

export function useTrades() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setTrades(JSON.parse(stored))
      } catch {
        setTrades([])
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trades))
    }
  }, [trades, isLoaded])

  const addTrade = useCallback((trade: Omit<Trade, 'id' | 'createdAt' | 'pnl'>) => {
    const pnl = trade.direction === 'BUY' 
      ? trade.exit - trade.entry 
      : trade.entry - trade.exit
    
    const newTrade: Trade = {
      ...trade,
      id: crypto.randomUUID(),
      pnl,
      createdAt: new Date().toISOString(),
    }
    setTrades(prev => [newTrade, ...prev])
    return newTrade
  }, [])

  const updateTrade = useCallback((id: string, updates: Partial<Omit<Trade, 'id' | 'createdAt'>>) => {
    setTrades(prev => prev.map(trade => {
      if (trade.id !== id) return trade
      
      const updatedTrade = { ...trade, ...updates }
      
      // Recalculate PnL if entry/exit/direction changed
      if (updates.entry !== undefined || updates.exit !== undefined || updates.direction !== undefined) {
        const entry = updates.entry ?? trade.entry
        const exit = updates.exit ?? trade.exit
        const direction = updates.direction ?? trade.direction
        updatedTrade.pnl = direction === 'BUY' ? exit - entry : entry - exit
      }
      
      return updatedTrade
    }))
  }, [])

  const deleteTrade = useCallback((id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id))
  }, [])

  const getStats = useCallback((): TradeStats => {
    const totalTrades = trades.length
    const winningTrades = trades.filter(t => t.pnl > 0)
    const losingTrades = trades.filter(t => t.pnl < 0)
    const wins = winningTrades.length
    const losses = losingTrades.length
    const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0)
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0

    // Calculate pair performance
    const pairPerformance: Record<string, { wins: number; losses: number; pnl: number }> = {}
    trades.forEach(t => {
      if (!pairPerformance[t.pair]) {
        pairPerformance[t.pair] = { wins: 0, losses: 0, pnl: 0 }
      }
      pairPerformance[t.pair].pnl += t.pnl
      if (t.pnl > 0) {
        pairPerformance[t.pair].wins++
      } else if (t.pnl < 0) {
        pairPerformance[t.pair].losses++
      }
    })
    
    const pairs = Object.entries(pairPerformance)
    const bestPair = pairs.length > 0 
      ? pairs.reduce((a, b) => a[1].pnl > b[1].pnl ? a : b)[0] 
      : undefined
    const worstPair = pairs.length > 0 
      ? pairs.reduce((a, b) => a[1].pnl < b[1].pnl ? a : b)[0] 
      : undefined

    // Calculate average RR
    const tradesWithRR = trades.filter(t => t.rr !== undefined)
    const averageRR = tradesWithRR.length > 0 
      ? tradesWithRR.reduce((sum, t) => sum + (t.rr || 0), 0) / tradesWithRR.length 
      : undefined

    // Calculate average profit/loss
    const averageProfit = winningTrades.length > 0
      ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length
      : undefined
    const averageLoss = losingTrades.length > 0
      ? Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length)
      : undefined

    // Calculate profit factor
    const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0)
    const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0))
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : undefined

    // Largest win/loss
    const largestWin = winningTrades.length > 0 
      ? Math.max(...winningTrades.map(t => t.pnl))
      : undefined
    const largestLoss = losingTrades.length > 0
      ? Math.abs(Math.min(...losingTrades.map(t => t.pnl)))
      : undefined

    // Calculate streaks (trades are newest first, so reverse for chronological)
    let currentWinStreak = 0
    let currentLossStreak = 0
    let maxWinStreak = 0
    let maxLossStreak = 0
    
    const chronologicalTrades = [...trades].reverse()
    chronologicalTrades.forEach(t => {
      if (t.pnl > 0) {
        currentWinStreak++
        currentLossStreak = 0
        maxWinStreak = Math.max(maxWinStreak, currentWinStreak)
      } else if (t.pnl < 0) {
        currentLossStreak++
        currentWinStreak = 0
        maxLossStreak = Math.max(maxLossStreak, currentLossStreak)
      }
    })

    return {
      totalTrades,
      wins,
      losses,
      winRate,
      totalPnl,
      bestPair,
      worstPair,
      averageRR,
      averageProfit,
      averageLoss,
      profitFactor,
      largestWin,
      largestLoss,
      winStreak: maxWinStreak,
      lossStreak: maxLossStreak,
      pairPerformance,
    }
  }, [trades])

  const getInsights = useCallback((stats: TradeStats): TradeInsight[] => {
    const insights: TradeInsight[] = []

    if (stats.totalTrades < 3) {
      return [{
        id: 'need-more-data',
        type: 'neutral',
        message: 'Add more trades to unlock performance insights',
        icon: 'target'
      }]
    }

    // Best performing pair insight
    if (stats.bestPair && stats.pairPerformance[stats.bestPair]) {
      const perf = stats.pairPerformance[stats.bestPair]
      const pairWinRate = perf.wins + perf.losses > 0 
        ? (perf.wins / (perf.wins + perf.losses)) * 100 
        : 0
      if (pairWinRate >= 60) {
        insights.push({
          id: 'best-pair',
          type: 'positive',
          message: `You perform best on ${stats.bestPair} with ${pairWinRate.toFixed(0)}% win rate`,
          icon: 'trophy'
        })
      }
    }

    // Win rate insight
    if (stats.winRate < 50) {
      insights.push({
        id: 'low-winrate',
        type: 'negative',
        message: `Your win rate is ${stats.winRate.toFixed(0)}% — focus on trade selection`,
        icon: 'alert'
      })
    } else if (stats.winRate >= 60) {
      insights.push({
        id: 'high-winrate',
        type: 'positive',
        message: `Strong ${stats.winRate.toFixed(0)}% win rate — maintain your edge`,
        icon: 'trophy'
      })
    }

    // Average loss vs profit insight
    if (stats.averageProfit && stats.averageLoss) {
      if (stats.averageLoss > stats.averageProfit) {
        insights.push({
          id: 'loss-larger',
          type: 'negative',
          message: 'Your average loss is larger than your average win — tighten stop losses',
          icon: 'alert'
        })
      } else if (stats.averageProfit > stats.averageLoss * 1.5) {
        insights.push({
          id: 'profit-larger',
          type: 'positive',
          message: 'Good risk management — profits exceed losses by 1.5x+',
          icon: 'trend'
        })
      }
    }

    // RR insight
    if (stats.averageRR !== undefined) {
      if (stats.averageRR < 1.5) {
        insights.push({
          id: 'low-rr',
          type: 'negative',
          message: `Average R:R of ${stats.averageRR.toFixed(1)} is too low — aim for 2:1 or better`,
          icon: 'target'
        })
      } else if (stats.averageRR >= 2) {
        insights.push({
          id: 'good-rr',
          type: 'positive',
          message: `Excellent average R:R of ${stats.averageRR.toFixed(1)} — strong execution`,
          icon: 'trophy'
        })
      }
    }

    // Profit factor insight
    if (stats.profitFactor !== undefined) {
      if (stats.profitFactor < 1) {
        insights.push({
          id: 'low-pf',
          type: 'negative',
          message: 'Profit factor below 1 — you are losing money overall',
          icon: 'alert'
        })
      } else if (stats.profitFactor >= 2) {
        insights.push({
          id: 'high-pf',
          type: 'positive',
          message: `Profit factor of ${stats.profitFactor.toFixed(1)} indicates consistent profitability`,
          icon: 'trend'
        })
      }
    }

    // Worst pair warning
    if (stats.worstPair && stats.pairPerformance[stats.worstPair]) {
      const worstPerf = stats.pairPerformance[stats.worstPair]
      if (worstPerf.pnl < 0 && (worstPerf.wins + worstPerf.losses) >= 3) {
        const worstWinRate = (worstPerf.wins / (worstPerf.wins + worstPerf.losses)) * 100
        if (worstWinRate < 40) {
          insights.push({
            id: 'worst-pair',
            type: 'negative',
            message: `Consider avoiding ${stats.worstPair} — only ${worstWinRate.toFixed(0)}% win rate`,
            icon: 'alert'
          })
        }
      }
    }

    // Loss streak warning
    if (stats.lossStreak && stats.lossStreak >= 3) {
      insights.push({
        id: 'loss-streak',
        type: 'negative',
        message: `Max losing streak of ${stats.lossStreak} trades — review your strategy`,
        icon: 'alert'
      })
    }

    // Return top 3 insights, prioritizing variety
    const positiveInsights = insights.filter(i => i.type === 'positive')
    const negativeInsights = insights.filter(i => i.type === 'negative')
    const neutralInsights = insights.filter(i => i.type === 'neutral')

    const result: TradeInsight[] = []
    
    // Mix positive and negative for balanced feedback
    if (negativeInsights.length > 0) result.push(negativeInsights[0])
    if (positiveInsights.length > 0) result.push(positiveInsights[0])
    if (negativeInsights.length > 1) result.push(negativeInsights[1])
    else if (positiveInsights.length > 1) result.push(positiveInsights[1])
    else if (neutralInsights.length > 0) result.push(neutralInsights[0])

    return result.slice(0, 3)
  }, [])

  const getLastTrade = useCallback(() => {
    return trades[0] || null
  }, [trades])

  return {
    trades,
    isLoaded,
    addTrade,
    updateTrade,
    deleteTrade,
    getStats,
    getInsights,
    getLastTrade,
  }
}
