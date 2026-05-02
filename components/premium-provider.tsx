"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface PremiumContextType {
  isPremium: boolean
  togglePremium: () => void
}

const PremiumContext = createContext<PremiumContextType | undefined>(undefined)

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [isPremium, setIsPremium] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('trader-toolkit-premium')
    if (stored === 'true') {
      setIsPremium(true)
    }
  }, [])

  const togglePremium = () => {
    const newValue = !isPremium
    setIsPremium(newValue)
    localStorage.setItem('trader-toolkit-premium', String(newValue))
  }

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <PremiumContext.Provider value={{ isPremium, togglePremium }}>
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
