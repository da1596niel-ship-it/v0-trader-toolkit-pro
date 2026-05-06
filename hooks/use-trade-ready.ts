'use client'

import { useState, useEffect, useCallback } from 'react'
import { TradeReadyChecklist } from '@/types/trade'

const STORAGE_KEY = 'trader-toolkit-trade-ready-history'

interface TradeReadyScore {
  score: number
  status: 'valid' | 'caution' | 'avoid'
  statusLabel: string
  subtitle: string
  confidence: 'high' | 'moderate' | null
  checklist: TradeReadyChecklist
}

interface TradeReadyHistoryEntry {
  id: string
  score: number
  status: string
  checklist: TradeReadyChecklist
  createdAt: string
}

// Premium weighted scoring
const WEIGHTS = {
  liquiditySweep: 30,
  structureConfirmed: 30,
  sessionAligned: 20,
  riskAcceptable: 20,
}

export function useTradeReady(isPremium: boolean = false) {
  const [checklist, setChecklist] = useState<TradeReadyChecklist>({
    liquiditySweep: false,
    structureConfirmed: false,
    sessionAligned: false,
    riskAcceptable: false,
  })
  const [history, setHistory] = useState<TradeReadyHistoryEntry[]>([])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setHistory(JSON.parse(stored))
      } catch {
        setHistory([])
      }
    }
  }, [])

  const calculateScore = useCallback((): TradeReadyScore => {
    let score: number
    
    if (isPremium) {
      // Weighted scoring for premium
      score = 0
      if (checklist.liquiditySweep) score += WEIGHTS.liquiditySweep
      if (checklist.structureConfirmed) score += WEIGHTS.structureConfirmed
      if (checklist.sessionAligned) score += WEIGHTS.sessionAligned
      if (checklist.riskAcceptable) score += WEIGHTS.riskAcceptable
    } else {
      // Simple 25% each for free
      const checks = Object.values(checklist).filter(Boolean).length
      score = checks * 25
    }
    
    let status: 'valid' | 'caution' | 'avoid'
    let statusLabel: string
    
    let subtitle: string
    let confidence: 'high' | 'moderate' | null = null
    
    if (score >= 75) {
      status = 'valid'
      statusLabel = 'EXECUTE TRADE'
      subtitle = 'All conditions aligned'
      if (isPremium) {
        confidence = score >= 86 ? 'high' : 'moderate'
      }
    } else if (score >= 50) {
      status = 'caution'
      statusLabel = 'WAIT'
      subtitle = 'Partial confirmation'
    } else {
      status = 'avoid'
      statusLabel = 'AVOID TRADE'
      subtitle = 'High risk / no confirmation'
    }
    
    return { score, status, statusLabel, subtitle, confidence, checklist }
  }, [checklist, isPremium])

  const updateChecklist = useCallback((key: keyof TradeReadyChecklist, value: boolean) => {
    setChecklist(prev => ({ ...prev, [key]: value }))
  }, [])

  const resetChecklist = useCallback(() => {
    setChecklist({
      liquiditySweep: false,
      structureConfirmed: false,
      sessionAligned: false,
      riskAcceptable: false,
    })
  }, [])

  const saveToHistory = useCallback(() => {
    const result = calculateScore()
    const entry: TradeReadyHistoryEntry = {
      id: crypto.randomUUID(),
      score: result.score,
      status: result.statusLabel,
      checklist: { ...checklist },
      createdAt: new Date().toISOString(),
    }
    
    const newHistory = [entry, ...history].slice(0, 50) // Keep last 50
    setHistory(newHistory)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory))
    
    return entry
  }, [calculateScore, checklist, history])

  return {
    checklist,
    updateChecklist,
    resetChecklist,
    calculateScore,
    history,
    saveToHistory,
    weights: WEIGHTS,
  }
}
