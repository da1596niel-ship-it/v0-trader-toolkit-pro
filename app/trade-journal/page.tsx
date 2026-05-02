"use client"

import { useState, useEffect } from 'react'
import { BookOpen, Plus, TrendingUp, TrendingDown, Trash2, Edit2, X, Check, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/header'
import { PremiumBadge, LockedOverlay } from '@/components/premium-badge'
import { usePremium } from '@/components/premium-provider'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { toast } from 'sonner'

interface Trade {
  id: string
  pair: string
  direction: 'buy' | 'sell'
  entryPrice: number
  exitPrice: number
  createdAt: number
}

const currencyPairs = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD',
  'NZD/USD', 'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'XAU/USD', 'BTC/USD'
]

export default function TradeJournal() {
  const { isPremium } = usePremium()
  const [mounted, setMounted] = useState(false)
  const [trades, setTrades] = useState<Trade[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [newTrade, setNewTrade] = useState({
    pair: '',
    direction: 'buy' as 'buy' | 'sell',
    entryPrice: '',
    exitPrice: '',
  })

  const [editTrade, setEditTrade] = useState({
    pair: '',
    direction: 'buy' as 'buy' | 'sell',
    entryPrice: '',
    exitPrice: '',
  })

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('trade-journal-trades')
    if (saved) {
      setTrades(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('trade-journal-trades', JSON.stringify(trades))
    }
  }, [trades, mounted])

  const addTrade = () => {
    if (!newTrade.pair || !newTrade.entryPrice || !newTrade.exitPrice) {
      toast.error('Please fill in all fields')
      return
    }

    const trade: Trade = {
      id: Date.now().toString(),
      pair: newTrade.pair,
      direction: newTrade.direction,
      entryPrice: parseFloat(newTrade.entryPrice),
      exitPrice: parseFloat(newTrade.exitPrice),
      createdAt: Date.now(),
    }

    setTrades(prev => [trade, ...prev])
    setNewTrade({ pair: '', direction: 'buy', entryPrice: '', exitPrice: '' })
    toast.success('Trade added successfully')
  }

  const deleteTrade = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id))
    toast.success('Trade deleted')
  }

  const startEdit = (trade: Trade) => {
    setEditingId(trade.id)
    setEditTrade({
      pair: trade.pair,
      direction: trade.direction,
      entryPrice: String(trade.entryPrice),
      exitPrice: String(trade.exitPrice),
    })
  }

  const saveEdit = (id: string) => {
    setTrades(prev => prev.map(t => {
      if (t.id === id) {
        return {
          ...t,
          pair: editTrade.pair,
          direction: editTrade.direction,
          entryPrice: parseFloat(editTrade.entryPrice),
          exitPrice: parseFloat(editTrade.exitPrice),
        }
      }
      return t
    }))
    setEditingId(null)
    toast.success('Trade updated')
  }

  const calculatePL = (trade: Trade): number => {
    const diff = trade.exitPrice - trade.entryPrice
    return trade.direction === 'buy' ? diff : -diff
  }

  const isWin = (trade: Trade): boolean => calculatePL(trade) > 0

  const totalTrades = trades.length
  const wins = trades.filter(isWin).length
  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0
  const totalPL = trades.reduce((acc, t) => acc + calculatePL(t), 0)

  if (!mounted) return null

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
            <BookOpen className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Trade Journal</h1>
            <p className="text-muted-foreground">Log and analyze your trades</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Trade Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Add New Trade
              </CardTitle>
              <CardDescription>Log your latest trade entry</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Field>
                  <FieldLabel>Pair</FieldLabel>
                  <Select value={newTrade.pair} onValueChange={(v) => setNewTrade(prev => ({ ...prev, pair: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pair" />
                    </SelectTrigger>
                    <SelectContent>
                      {currencyPairs.map(pair => (
                        <SelectItem key={pair} value={pair}>{pair}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>Direction</FieldLabel>
                  <Select value={newTrade.direction} onValueChange={(v: 'buy' | 'sell') => setNewTrade(prev => ({ ...prev, direction: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buy">Buy</SelectItem>
                      <SelectItem value="sell">Sell</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>Entry Price</FieldLabel>
                  <Input
                    type="number"
                    step="0.00001"
                    placeholder="1.23456"
                    value={newTrade.entryPrice}
                    onChange={(e) => setNewTrade(prev => ({ ...prev, entryPrice: e.target.value }))}
                    className="font-mono"
                  />
                </Field>

                <Field>
                  <FieldLabel>Exit Price</FieldLabel>
                  <Input
                    type="number"
                    step="0.00001"
                    placeholder="1.23789"
                    value={newTrade.exitPrice}
                    onChange={(e) => setNewTrade(prev => ({ ...prev, exitPrice: e.target.value }))}
                    className="font-mono"
                  />
                </Field>
              </div>

              <Button onClick={addTrade} className="mt-4 w-full md:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Trade
              </Button>
            </CardContent>
          </Card>

          {/* Stats - Premium */}
          {!isPremium ? (
            <LockedOverlay>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-accent" />
                    Statistics
                    <PremiumBadge />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <div className="text-sm text-muted-foreground">Total Trades</div>
                    <div className="text-2xl font-bold font-mono">--</div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <div className="text-sm text-muted-foreground">Win Rate</div>
                    <div className="text-2xl font-bold font-mono">--%</div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <div className="text-sm text-muted-foreground">Net P/L</div>
                    <div className="text-2xl font-bold font-mono">--</div>
                  </div>
                </CardContent>
              </Card>
            </LockedOverlay>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-accent" />
                  Statistics
                  <PremiumBadge />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="text-sm text-muted-foreground">Total Trades</div>
                  <div className="text-2xl font-bold font-mono">{totalTrades}</div>
                </div>
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="text-sm text-muted-foreground">Win Rate</div>
                  <div className="text-2xl font-bold font-mono text-primary">{winRate.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground mt-1">{wins}W / {totalTrades - wins}L</div>
                </div>
                <div className={`p-3 rounded-lg ${totalPL >= 0 ? 'bg-success/10 border border-success/20' : 'bg-destructive/10 border border-destructive/20'}`}>
                  <div className="text-sm text-muted-foreground">Net P/L (pips)</div>
                  <div className={`text-2xl font-bold font-mono ${totalPL >= 0 ? 'text-primary' : 'text-destructive'}`}>
                    {totalPL >= 0 ? '+' : ''}{(totalPL * 10000).toFixed(1)}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Trades Table */}
        {!isPremium ? (
          <div className="mt-6">
            <LockedOverlay>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Trade History
                    <PremiumBadge />
                  </CardTitle>
                  <CardDescription>View and manage all your trades</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Pair</TableHead>
                        <TableHead>Direction</TableHead>
                        <TableHead>Entry</TableHead>
                        <TableHead>Exit</TableHead>
                        <TableHead>P/L</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          Unlock Premium to view trade history
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </LockedOverlay>
          </div>
        ) : (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                Trade History
                <PremiumBadge />
              </CardTitle>
              <CardDescription>View and manage all your trades</CardDescription>
            </CardHeader>
            <CardContent>
              {trades.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No trades recorded yet. Add your first trade above.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Pair</TableHead>
                        <TableHead>Direction</TableHead>
                        <TableHead>Entry</TableHead>
                        <TableHead>Exit</TableHead>
                        <TableHead>P/L</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trades.map(trade => {
                        const pl = calculatePL(trade)
                        const win = pl > 0
                        const isEditing = editingId === trade.id

                        return (
                          <TableRow key={trade.id}>
                            <TableCell className="font-mono text-sm">
                              {new Date(trade.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              {isEditing ? (
                                <Select value={editTrade.pair} onValueChange={(v) => setEditTrade(prev => ({ ...prev, pair: v }))}>
                                  <SelectTrigger className="w-28">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {currencyPairs.map(pair => (
                                      <SelectItem key={pair} value={pair}>{pair}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <span className="font-medium">{trade.pair}</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {isEditing ? (
                                <Select value={editTrade.direction} onValueChange={(v: 'buy' | 'sell') => setEditTrade(prev => ({ ...prev, direction: v }))}>
                                  <SelectTrigger className="w-20">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="buy">Buy</SelectItem>
                                    <SelectItem value="sell">Sell</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Badge variant="outline" className={trade.direction === 'buy' ? 'border-primary/30 text-primary' : 'border-destructive/30 text-destructive'}>
                                  {trade.direction === 'buy' ? (
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                  ) : (
                                    <TrendingDown className="h-3 w-3 mr-1" />
                                  )}
                                  {trade.direction.toUpperCase()}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="font-mono">
                              {isEditing ? (
                                <Input
                                  type="number"
                                  step="0.00001"
                                  value={editTrade.entryPrice}
                                  onChange={(e) => setEditTrade(prev => ({ ...prev, entryPrice: e.target.value }))}
                                  className="w-24 font-mono"
                                />
                              ) : (
                                trade.entryPrice.toFixed(5)
                              )}
                            </TableCell>
                            <TableCell className="font-mono">
                              {isEditing ? (
                                <Input
                                  type="number"
                                  step="0.00001"
                                  value={editTrade.exitPrice}
                                  onChange={(e) => setEditTrade(prev => ({ ...prev, exitPrice: e.target.value }))}
                                  className="w-24 font-mono"
                                />
                              ) : (
                                trade.exitPrice.toFixed(5)
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge className={win ? 'bg-success/20 text-primary border-success/30' : 'bg-destructive/20 text-destructive border-destructive/30'}>
                                {win ? '+' : ''}{(pl * 10000).toFixed(1)} pips
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {isEditing ? (
                                <div className="flex gap-1 justify-end">
                                  <Button size="icon" variant="ghost" onClick={() => saveEdit(trade.id)}>
                                    <Check className="h-4 w-4 text-primary" />
                                  </Button>
                                  <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}>
                                    <X className="h-4 w-4 text-muted-foreground" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex gap-1 justify-end">
                                  <Button size="icon" variant="ghost" onClick={() => startEdit(trade)}>
                                    <Edit2 className="h-4 w-4 text-muted-foreground" />
                                  </Button>
                                  <Button size="icon" variant="ghost" onClick={() => deleteTrade(trade.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
