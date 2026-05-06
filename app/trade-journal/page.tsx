'use client'

import { useState } from 'react'
import { Header } from '@/components/header'
import { PremiumLock, PremiumBadge } from '@/components/premium-lock'
import { usePremium } from '@/context/premium-context'
import { useTrades } from '@/hooks/use-trades'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  Award,
  AlertTriangle,
  Lightbulb,
  Target,
  Clock,
  Trophy,
  Pencil,
  X,
  Check,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Trade } from '@/types/trade'

const CURRENCY_PAIRS = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 
  'USD/CAD', 'NZD/USD', 'EUR/GBP', 'EUR/JPY', 'GBP/JPY',
  'XAU/USD', 'BTC/USD', 'ETH/USD'
]

const insightIcons = {
  trophy: Trophy,
  alert: AlertTriangle,
  trend: TrendingUp,
  target: Target,
  clock: Clock,
}

export default function TradeJournalPage() {
  const { isPremium } = usePremium()
  const { trades, addTrade, updateTrade, deleteTrade, getStats, getInsights, isLoaded } = useTrades()
  
  const [pair, setPair] = useState<string>('')
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY')
  const [entry, setEntry] = useState<string>('')
  const [exit, setExit] = useState<string>('')
  const [rr, setRr] = useState<string>('')
  const [showForm, setShowForm] = useState(false)
  const [editingTrade, setEditingTrade] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<{
    pair: string
    direction: 'BUY' | 'SELL'
    entry: string
    exit: string
    rr: string
  }>({ pair: '', direction: 'BUY', entry: '', exit: '', rr: '' })

  const stats = getStats()
  const insights = getInsights(stats)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!pair || !entry || !exit) return
    
    addTrade({
      pair,
      direction,
      entry: parseFloat(entry),
      exit: parseFloat(exit),
      rr: rr ? parseFloat(rr) : undefined,
    })
    
    setPair('')
    setDirection('BUY')
    setEntry('')
    setExit('')
    setRr('')
    setShowForm(false)
  }

  const startEditing = (trade: Trade) => {
    setEditingTrade(trade.id)
    setEditForm({
      pair: trade.pair,
      direction: trade.direction,
      entry: trade.entry.toString(),
      exit: trade.exit.toString(),
      rr: trade.rr?.toString() || '',
    })
  }

  const saveEdit = (id: string) => {
    updateTrade(id, {
      pair: editForm.pair,
      direction: editForm.direction,
      entry: parseFloat(editForm.entry),
      exit: parseFloat(editForm.exit),
      rr: editForm.rr ? parseFloat(editForm.rr) : undefined,
    })
    setEditingTrade(null)
  }

  const cancelEdit = () => {
    setEditingTrade(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-emerald-500" />
              Trade Journal
            </h1>
            <p className="text-muted-foreground mt-1">
              Intelligence System — Track, analyze, improve
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Add Trade
          </Button>
        </div>

        <div className="space-y-6">
          {/* Add Trade Form */}
          {showForm && (
            <Card className="border-emerald-500/30">
              <CardHeader>
                <CardTitle className="text-lg">New Trade Entry</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Currency Pair</Label>
                      <Select value={pair} onValueChange={setPair}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select pair" />
                        </SelectTrigger>
                        <SelectContent>
                          {CURRENCY_PAIRS.map((p) => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Direction</Label>
                      <Select value={direction} onValueChange={(v) => setDirection(v as 'BUY' | 'SELL')}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BUY">BUY</SelectItem>
                          <SelectItem value="SELL">SELL</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Entry Price</Label>
                      <Input
                        type="number"
                        step="0.00001"
                        value={entry}
                        onChange={(e) => setEntry(e.target.value)}
                        placeholder="1.08500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Exit Price</Label>
                      <Input
                        type="number"
                        step="0.00001"
                        value={exit}
                        onChange={(e) => setExit(e.target.value)}
                        placeholder="1.08700"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Risk:Reward (optional)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={rr}
                      onChange={(e) => setRr(e.target.value)}
                      placeholder="2.0"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">
                      Save Trade
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Key Stats Panel */}
          {isLoaded && stats.totalTrades > 0 && (
            <Card className="bg-gradient-to-br from-card to-card/50 border-border/50">
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Total Trades</p>
                    <p className="text-3xl font-bold text-foreground">{stats.totalTrades}</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Win Rate</p>
                    <p className={cn(
                      'text-3xl font-bold',
                      stats.winRate >= 50 ? 'text-emerald-500' : 'text-red-500'
                    )}>
                      {stats.winRate.toFixed(0)}%
                    </p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Wins / Losses</p>
                    <p className="text-3xl font-bold">
                      <span className="text-emerald-500">{stats.wins}</span>
                      <span className="text-muted-foreground mx-1">/</span>
                      <span className="text-red-500">{stats.losses}</span>
                    </p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Total PnL</p>
                    <p className={cn(
                      'text-3xl font-bold',
                      stats.totalPnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                    )}>
                      {stats.totalPnl >= 0 ? '+' : ''}{stats.totalPnl.toFixed(5)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance Insights - Premium */}
          <Card className={cn(
            'transition-all duration-300',
            !isPremium && 'relative overflow-hidden'
          )}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                Performance Insights
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>AI-powered trading feedback</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                <div className="space-y-3">
                  {insights.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      <Lightbulb className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No insights yet — add more trades to unlock feedback</p>
                    </div>
                  ) : (
                    insights.map((insight) => {
                      const IconComponent = insightIcons[insight.icon]
                      return (
                        <div 
                          key={insight.id}
                          className={cn(
                            'flex items-start gap-3 p-4 rounded-lg border transition-all duration-300',
                            insight.type === 'positive' && 'bg-emerald-500/10 border-emerald-500/30',
                            insight.type === 'negative' && 'bg-red-500/10 border-red-500/30',
                            insight.type === 'neutral' && 'bg-blue-500/10 border-blue-500/30'
                          )}
                        >
                          <div className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                            insight.type === 'positive' && 'bg-emerald-500/20',
                            insight.type === 'negative' && 'bg-red-500/20',
                            insight.type === 'neutral' && 'bg-blue-500/20'
                          )}>
                            <IconComponent className={cn(
                              'h-4 w-4',
                              insight.type === 'positive' && 'text-emerald-500',
                              insight.type === 'negative' && 'text-red-500',
                              insight.type === 'neutral' && 'text-blue-500'
                            )} />
                          </div>
                          <p className={cn(
                            'text-sm font-medium',
                            insight.type === 'positive' && 'text-emerald-400',
                            insight.type === 'negative' && 'text-red-400',
                            insight.type === 'neutral' && 'text-blue-400'
                          )}>
                            {insight.message}
                          </p>
                        </div>
                      )
                    })
                  )}
                </div>
              </PremiumLock>
            </CardContent>
          </Card>

          {/* Advanced Stats - Premium */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                Advanced Analytics
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>Deep performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground">Best Pair</span>
                    </div>
                    <p className="text-xl font-bold text-emerald-500">
                      {stats.bestPair || 'N/A'}
                    </p>
                    {stats.bestPair && stats.pairPerformance[stats.bestPair] && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.pairPerformance[stats.bestPair].wins}W / {stats.pairPerformance[stats.bestPair].losses}L
                      </p>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <span className="text-xs text-muted-foreground">Worst Pair</span>
                    </div>
                    <p className="text-xl font-bold text-red-500">
                      {stats.worstPair || 'N/A'}
                    </p>
                    {stats.worstPair && stats.pairPerformance[stats.worstPair] && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.pairPerformance[stats.worstPair].wins}W / {stats.pairPerformance[stats.worstPair].losses}L
                      </p>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-blue-500" />
                      <span className="text-xs text-muted-foreground">Avg R:R</span>
                    </div>
                    <p className="text-xl font-bold text-blue-500">
                      {stats.averageRR ? `1:${stats.averageRR.toFixed(1)}` : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground">Avg Profit</span>
                    </div>
                    <p className="text-xl font-bold text-emerald-500">
                      {stats.averageProfit ? `+${stats.averageProfit.toFixed(5)}` : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="h-4 w-4 text-red-500" />
                      <span className="text-xs text-muted-foreground">Avg Loss</span>
                    </div>
                    <p className="text-xl font-bold text-red-500">
                      {stats.averageLoss ? `-${stats.averageLoss.toFixed(5)}` : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="h-4 w-4 text-amber-500" />
                      <span className="text-xs text-muted-foreground">Profit Factor</span>
                    </div>
                    <p className={cn(
                      'text-xl font-bold',
                      stats.profitFactor && stats.profitFactor >= 1 ? 'text-emerald-500' : 'text-red-500'
                    )}>
                      {stats.profitFactor ? stats.profitFactor.toFixed(2) : 'N/A'}
                    </p>
                  </div>
                </div>
              </PremiumLock>
            </CardContent>
          </Card>

          {/* Trade List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Trade History</CardTitle>
              <CardDescription>{trades.length} trades recorded</CardDescription>
            </CardHeader>
            <CardContent>
              {!isLoaded ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading trades...
                </div>
              ) : trades.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No trades recorded yet</p>
                  <p className="text-sm">Add your first trade to get started</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {trades.map((trade) => (
                    <div 
                      key={trade.id}
                      className={cn(
                        'p-4 rounded-lg bg-muted/30 border border-border hover:bg-muted/50 transition-all duration-200',
                        editingTrade === trade.id && 'ring-2 ring-blue-500/50'
                      )}
                    >
                      {editingTrade === trade.id ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <Select value={editForm.pair} onValueChange={(v) => setEditForm(prev => ({ ...prev, pair: v }))}>
                              <SelectTrigger className="w-full h-9">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {CURRENCY_PAIRS.map((p) => (
                                  <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select value={editForm.direction} onValueChange={(v) => setEditForm(prev => ({ ...prev, direction: v as 'BUY' | 'SELL' }))}>
                              <SelectTrigger className="w-full h-9">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="BUY">BUY</SelectItem>
                                <SelectItem value="SELL">SELL</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <Input
                              type="number"
                              step="0.00001"
                              value={editForm.entry}
                              onChange={(e) => setEditForm(prev => ({ ...prev, entry: e.target.value }))}
                              placeholder="Entry"
                              className="h-9"
                            />
                            <Input
                              type="number"
                              step="0.00001"
                              value={editForm.exit}
                              onChange={(e) => setEditForm(prev => ({ ...prev, exit: e.target.value }))}
                              placeholder="Exit"
                              className="h-9"
                            />
                            <Input
                              type="number"
                              step="0.1"
                              value={editForm.rr}
                              onChange={(e) => setEditForm(prev => ({ ...prev, rr: e.target.value }))}
                              placeholder="R:R"
                              className="h-9"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="ghost" onClick={cancelEdit}>
                              <X className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                            <Button size="sm" onClick={() => saveEdit(trade.id)}>
                              <Check className="h-4 w-4 mr-1" />
                              Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              'w-10 h-10 rounded-lg flex items-center justify-center',
                              trade.pnl >= 0 ? 'bg-emerald-500/20' : 'bg-red-500/20'
                            )}>
                              {trade.pnl >= 0 ? (
                                <TrendingUp className="h-5 w-5 text-emerald-500" />
                              ) : (
                                <TrendingDown className="h-5 w-5 text-red-500" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-foreground">{trade.pair}</p>
                                <span className={cn(
                                  'text-xs px-2 py-0.5 rounded font-medium',
                                  trade.direction === 'BUY' 
                                    ? 'bg-emerald-500/20 text-emerald-500' 
                                    : 'bg-red-500/20 text-red-500'
                                )}>
                                  {trade.direction}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {trade.entry} → {trade.exit} • {new Date(trade.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className={cn(
                                'font-bold',
                                trade.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                              )}>
                                {trade.pnl >= 0 ? '+' : ''}{trade.pnl.toFixed(5)}
                              </p>
                              {trade.rr && (
                                <p className="text-xs text-muted-foreground">
                                  R:R 1:{trade.rr.toFixed(1)}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-blue-500"
                                onClick={() => startEditing(trade)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteTrade(trade.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
