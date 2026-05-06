'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type TierLevel = 'free' | 'premium' | 'proplus'

interface PremiumContextType {
  tier: TierLevel
  isPremium: boolean
  isProPlus: boolean
  togglePremium: () => void
  unlockPremium: () => void
  toggleProPlus: () => void
  unlockProPlus: () => void
  setTier: (tier: TierLevel) => void
}

const PremiumContext = createContext<PremiumContextType | undefined>(undefined)

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [tier, setTierState] = useState<TierLevel>('free')

  useEffect(() => {
    const stored = localStorage.getItem('trader-toolkit-tier')
    if (stored === 'premium' || stored === 'proplus') {
      setTierState(stored)
    } else {
      // Legacy support
      const legacyPremium = localStorage.getItem('trader-toolkit-premium')
      if (legacyPremium === 'true') {
        setTierState('premium')
      }
    }
  }, [])

  const setTier = (newTier: TierLevel) => {
    setTierState(newTier)
    localStorage.setItem('trader-toolkit-tier', newTier)
  }

  const togglePremium = () => {
    if (tier === 'premium') {
      setTier('free')
    } else if (tier === 'free') {
      setTier('premium')
    }
  }

  const unlockPremium = () => {
    if (tier === 'free') {
      setTier('premium')
    }
  }

  const toggleProPlus = () => {
    if (tier === 'proplus') {
      setTier('premium')
    } else {
      setTier('proplus')
    }
  }

  const unlockProPlus = () => {
    setTier('proplus')
  }

  const isPremium = tier === 'premium' || tier === 'proplus'
  const isProPlus = tier === 'proplus'

  return (
    <PremiumContext.Provider value={{ 
      tier, 
      isPremium, 
      isProPlus, 
      togglePremium, 
      unlockPremium,
      toggleProPlus,
      unlockProPlus,
      setTier
    }}>
      {children}
    </PremiumContext.Provider>
  )
}

export function usePremium() {
  const context = useContext(PremiumContext)
  if (context === undefined) {
    throw new Error('usePremium must be used within a PremiumProvider')
  }
  return context
}
