'use client'

import { Header } from '@/components/header'
import { NavCard } from '@/components/nav-card'
import { SessionBadge } from '@/components/session-badge'
import { useTrades } from '@/hooks/use-trades'
import { useTradeReady } from '@/hooks/use-trade-ready'
import { usePremium } from '@/context/premium-context'
import { Calculator, Clock, BookOpen, Target, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function HomePage() {
  const { getLastTrade, getStats, isLoaded } = useTrades()
  const { isPremium } = usePremium()
  const { calculateScore } = useTradeReady(isPremium)
  
  const lastTrade = getLastTrade()
  const stats = getStats()
  const tradeReadyScore = calculateScore()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Trader Toolkit Pro
          </h1>
          <p className="text-muted-foreground">
            Risk • Session • Execution • Performance
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {/* Live Session Status */}
          <div className="p-4 rounded-xl border border-border bg-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Live Session</p>
            <SessionBadge />
          </div>

          {/* Trade Ready Score Preview */}
          <div className="p-4 rounded-xl border border-border bg-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Trade Ready Score</p>
            <div className="flex items-center gap-3">
              <div className={cn(
                'w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg',
                tradeReadyScore.status === 'valid' && 'bg-[#00ff00]/20 text-[#00ff00]',
                tradeReadyScore.status === 'caution' && 'bg-[#ffff00]/20 text-[#ffff00]',
                tradeReadyScore.status === 'avoid' && 'bg-[#ff0000]/20 text-[#ff0000]'
              )}>
                {tradeReadyScore.score}%
              </div>
              <div>
                <p className={cn(
                  'text-sm font-bold',
                  tradeReadyScore.status === 'valid' && 'text-[#00ff00]',
                  tradeReadyScore.status === 'caution' && 'text-[#ffff00]',
                  tradeReadyScore.status === 'avoid' && 'text-[#ff0000]'
                )}>
                  {tradeReadyScore.statusLabel}
                </p>
                <p className="text-xs text-muted-foreground">{tradeReadyScore.subtitle}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Last Trade Summary */}
        {isLoaded && (
          <div className="p-4 rounded-xl border border-border bg-card mb-8">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Last Trade</p>
            {lastTrade ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    lastTrade.pnl >= 0 ? 'bg-emerald-500/20' : 'bg-red-500/20'
                  )}>
                    {lastTrade.pnl >= 0 ? (
                      <TrendingUp className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{lastTrade.pair}</p>
                    <p className="text-xs text-muted-foreground">
                      {lastTrade.direction} • {new Date(lastTrade.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    'font-bold',
                    lastTrade.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                  )}>
                    {lastTrade.pnl >= 0 ? '+' : ''}{lastTrade.pnl.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Win Rate: {stats.winRate.toFixed(0)}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No trades recorded yet</p>
            )}
          </div>
        )}

        {/* Navigation Cards */}
        <div className="space-y-3">
          <NavCard
            href="/risk-calculator"
            icon={Calculator}
            title="Risk Calculator"
            description="Calculate position size and risk amount"
            accentColor="primary"
          />
          <NavCard
            href="/session-engine"
            icon={Clock}
            title="Session Engine"
            description="Track market sessions and killzones"
            accentColor="blue"
          />
          <NavCard
            href="/trade-journal"
            icon={BookOpen}
            title="Trade Journal"
            description="Log and analyze your trades"
            accentColor="emerald"
          />
          <NavCard
            href="/trade-ready"
            icon={Target}
            title="Trade Ready System"
            description="Validate your trade setup"
            accentColor="amber"
          />
        </div>

        {/* Quick Stats */}
        {isLoaded && stats.totalTrades > 0 && (
          <div className="mt-8 p-4 rounded-xl border border-border bg-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Performance Overview</p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{stats.totalTrades}</p>
                <p className="text-xs text-muted-foreground">Total Trades</p>
              </div>
              <div>
                <p className={cn(
                  'text-2xl font-bold',
                  stats.winRate >= 50 ? 'text-emerald-500' : 'text-red-500'
                )}>
                  {stats.winRate.toFixed(0)}%
                </p>
                <p className="text-xs text-muted-foreground">Win Rate</p>
              </div>
              <div>
                <p className={cn(
                  'text-2xl font-bold',
                  stats.totalPnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                )}>
                  {stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">Total PnL</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
