"use client"

import { Lock, Crown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function PremiumBadge({ className = '' }: { className?: string }) {
  return (
    <Badge 
      variant="outline" 
      className={`bg-accent/20 text-accent border-accent/30 gap-1 ${className}`}
    >
      <Crown className="h-3 w-3" />
      Premium
    </Badge>
  )
}

export function LockedOverlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="opacity-40 pointer-events-none select-none">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm rounded-lg">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Lock className="h-6 w-6" />
          <span className="text-sm font-medium">Premium Feature</span>
        </div>
      </div>
    </div>
  )
}
