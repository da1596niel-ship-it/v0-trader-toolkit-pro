"use client"

import Link from 'next/link'
import { Crown, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePremium } from '@/components/premium-provider'

export function Header() {
  const { isPremium, togglePremium } = usePremium()

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-lg text-foreground">Trader Toolkit Pro</h1>
            <p className="text-xs text-muted-foreground">Risk • Session • Execution • Performance</p>
          </div>
        </Link>
        
        <Button
          onClick={togglePremium}
          variant={isPremium ? "default" : "outline"}
          className={isPremium 
            ? "bg-accent text-accent-foreground hover:bg-accent/90 gap-2" 
            : "border-accent/30 text-accent hover:bg-accent/10 gap-2"
          }
        >
          <Crown className="h-4 w-4" />
          {isPremium ? "Premium Active" : "Unlock Premium"}
        </Button>
      </div>
    </header>
  )
}
