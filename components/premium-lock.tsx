'use client'

import { usePremium } from '@/context/premium-context'
import { Button } from '@/components/ui/button'
import { Crown, Lock } from 'lucide-react'

interface PremiumLockProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  showUnlockButton?: boolean
}

export function PremiumLock({ children, fallback, showUnlockButton = true }: PremiumLockProps) {
  const { isPremium, unlockPremium } = usePremium()

  if (isPremium) {
    return <>{children}</>
  }

  return (
    <div className="relative">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3 rounded-lg border border-border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Lock className="h-4 w-4" />
          <span className="text-sm font-medium">Premium Feature</span>
        </div>
        {showUnlockButton && (
          <Button onClick={unlockPremium} size="sm" className="gap-1.5">
            <Crown className="h-3.5 w-3.5" />
            Unlock Premium
          </Button>
        )}
      </div>
      <div className="opacity-30 pointer-events-none">
        {fallback || children}
      </div>
    </div>
  )
}

export function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
      <Crown className="h-3 w-3" />
      PRO
    </span>
  )
}
