'use client'

import { useState, useMemo } from 'react'
import { Header } from '@/components/header'
import { PremiumLock, PremiumBadge } from '@/components/premium-lock'
import { usePremium } from '@/context/premium-context'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Calculator, DollarSign, Target, TrendingUp, AlertTriangle, Zap, Shield, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function RiskCalculatorPage() {
  const { isPremium } = usePremium()
  
  const [accountBalance, setAccountBalance] = useState<string>('10000')
  const [riskPercent, setRiskPercent] = useState<string>('1')
  const [stopLoss, setStopLoss] = useState<string>('20')
  const [takeProfit, setTakeProfit] = useState<string>('')

  const calculations = useMemo(() => {
    const balance = parseFloat(accountBalance) || 0
    const risk = parseFloat(riskPercent) || 0
    const sl = parseFloat(stopLoss) || 0
    const tp = parseFloat(takeProfit) || 0
    
    const riskAmount = balance * (risk / 100)
    const lotSize = sl > 0 ? riskAmount / sl : 0
    const rrRatio = sl > 0 && tp > 0 ? tp / sl : 0
    const potentialProfit = riskAmount * rrRatio
    
    // Validation
    const isStopLossValid = sl >= 1
    const isStopLossWarning = sl > 0 && sl < 5
    
    // RR Rating
    let rrRating: 'good' | 'moderate' | 'poor' | null = null
    if (tp > 0 && sl > 0) {
      if (rrRatio > 2) rrRating = 'good'
      else if (rrRatio >= 1) rrRating = 'moderate'
      else rrRating = 'poor'
    }
    
    return {
      riskAmount,
      lotSize,
      rrRatio,
      potentialProfit,
      isStopLossValid,
      isStopLossWarning,
      rrRating,
    }
  }, [accountBalance, riskPercent, stopLoss, takeProfit])

  const getRRColor = (rating: 'good' | 'moderate' | 'poor' | null) => {
    switch (rating) {
      case 'good': return 'text-[#00ff00]'
      case 'moderate': return 'text-[#ffff00]'
      case 'poor': return 'text-[#ff0000]'
      default: return 'text-muted-foreground'
    }
  }

  const getRRBgColor = (rating: 'good' | 'moderate' | 'poor' | null) => {
    switch (rating) {
      case 'good': return 'bg-[#00ff00]/10 border-[#00ff00]/30'
      case 'moderate': return 'bg-[#ffff00]/10 border-[#ffff00]/30'
      case 'poor': return 'bg-[#ff0000]/10 border-[#ff0000]/30'
      default: return 'bg-muted border-border'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Calculator className="h-6 w-6 text-primary" />
            Precision Risk Engine
          </h1>
          <p className="text-muted-foreground mt-1">
            Calculate exact position sizing for real trade execution
          </p>
        </div>

        <div className="space-y-6">
          {/* Inputs Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Trade Parameters
              </CardTitle>
              <CardDescription>Enter your trade setup details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="balance">Account Balance ($)</Label>
                  <Input
                    id="balance"
                    type="number"
                    value={accountBalance}
                    onChange={(e) => setAccountBalance(e.target.value)}
                    placeholder="10000"
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="risk">Risk % (default 1%)</Label>
                  <Input
                    id="risk"
                    type="number"
                    value={riskPercent}
                    onChange={(e) => setRiskPercent(e.target.value)}
                    placeholder="1"
                    step="0.1"
                    min="0"
                    max="100"
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stopLoss">Stop Loss (pips)</Label>
                  <Input
                    id="stopLoss"
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    placeholder="20"
                    className={cn(
                      "transition-all duration-200 focus:ring-2",
                      calculations.isStopLossWarning && "border-[#ffff00]/50 focus:ring-[#ffff00]/30",
                      !calculations.isStopLossValid && stopLoss !== '' && "border-[#ff0000]/50 focus:ring-[#ff0000]/30"
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="takeProfit">Take Profit (pips) <span className="text-muted-foreground text-xs">optional</span></Label>
                  <Input
                    id="takeProfit"
                    type="number"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                    placeholder="40"
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              {/* Stop Loss Warning */}
              {stopLoss !== '' && !calculations.isStopLossValid && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#ff0000]/10 border border-[#ff0000]/30 transition-all duration-300">
                  <AlertTriangle className="h-4 w-4 text-[#ff0000] flex-shrink-0" />
                  <p className="text-sm text-[#ff0000]">
                    Stop loss must be at least 1 pip
                  </p>
                </div>
              )}
              {calculations.isStopLossWarning && calculations.isStopLossValid && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#ffff00]/10 border border-[#ffff00]/30 transition-all duration-300">
                  <AlertTriangle className="h-4 w-4 text-[#ffff00] flex-shrink-0" />
                  <p className="text-sm text-[#ffff00]">
                    Very tight stop loss - ensure precision entry
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Card */}
          <Card className="overflow-hidden">
            <CardHeader className="bg-primary/5 border-b border-primary/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Risk Calculation Results
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Lot Size - Primary Output */}
                <div className="col-span-2 p-5 rounded-xl bg-primary/10 border border-primary/30 transition-all duration-300">
                  <p className="text-sm text-muted-foreground mb-1">Suggested Lot Size</p>
                  <p className="text-4xl font-bold text-primary tracking-tight transition-all duration-300">
                    {calculations.isStopLossValid ? calculations.lotSize.toFixed(2) : '—'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Standard lots for {stopLoss || '—'} pip stop loss
                  </p>
                </div>

                {/* Risk Amount */}
                <div className="p-4 rounded-lg bg-muted/50 border border-border transition-all duration-300">
                  <p className="text-sm text-muted-foreground mb-1">Risk Amount</p>
                  <p className="text-2xl font-bold text-foreground">
                    ${calculations.riskAmount.toFixed(2)}
                  </p>
                </div>

                {/* Stop Loss Display */}
                <div className="p-4 rounded-lg bg-muted/50 border border-border transition-all duration-300">
                  <p className="text-sm text-muted-foreground mb-1">Stop Loss</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stopLoss || '—'} <span className="text-sm font-normal text-muted-foreground">pips</span>
                  </p>
                </div>

                {/* Take Profit Display */}
                <div className="p-4 rounded-lg bg-muted/50 border border-border transition-all duration-300">
                  <p className="text-sm text-muted-foreground mb-1">Take Profit</p>
                  <p className="text-2xl font-bold text-foreground">
                    {takeProfit || '—'} <span className="text-sm font-normal text-muted-foreground">pips</span>
                  </p>
                </div>

                {/* Risk to Reward Ratio */}
                <div className={cn(
                  "p-4 rounded-lg border transition-all duration-300",
                  getRRBgColor(calculations.rrRating)
                )}>
                  <p className="text-sm text-muted-foreground mb-1">Risk-to-Reward</p>
                  <p className={cn(
                    "text-2xl font-bold transition-all duration-300",
                    getRRColor(calculations.rrRating)
                  )}>
                    {calculations.rrRatio > 0 ? `1:${calculations.rrRatio.toFixed(1)}` : '—'}
                  </p>
                </div>
              </div>

              {/* RR Indicator */}
              {calculations.rrRating && (
                <div className={cn(
                  "flex items-center gap-2 p-3 rounded-lg border transition-all duration-300",
                  getRRBgColor(calculations.rrRating)
                )}>
                  {calculations.rrRating === 'good' && (
                    <>
                      <TrendingUp className="h-4 w-4 text-[#00ff00]" />
                      <p className="text-sm text-[#00ff00]">Excellent R:R ratio - favorable risk profile</p>
                    </>
                  )}
                  {calculations.rrRating === 'moderate' && (
                    <>
                      <ChevronRight className="h-4 w-4 text-[#ffff00]" />
                      <p className="text-sm text-[#ffff00]">Acceptable R:R - consider higher targets</p>
                    </>
                  )}
                  {calculations.rrRating === 'poor' && (
                    <>
                      <AlertTriangle className="h-4 w-4 text-[#ff0000]" />
                      <p className="text-sm text-[#ff0000]">Poor R:R ratio - risk exceeds potential reward</p>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Premium: Execution Mode Panel */}
          <Card className={cn(
            "overflow-hidden transition-all duration-500",
            !isPremium && "relative"
          )}>
            <CardHeader className="bg-amber-500/5 border-b border-amber-500/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500" />
                Execution Mode
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>Real-time trade execution summary</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <PremiumLock>
                <div className="space-y-4">
                  {/* Execution Summary */}
                  <div className={cn(
                    "p-6 rounded-xl border-2 transition-all duration-500",
                    calculations.rrRating === 'good' && "bg-[#00ff00]/5 border-[#00ff00]/40",
                    calculations.rrRating === 'moderate' && "bg-[#ffff00]/5 border-[#ffff00]/40",
                    calculations.rrRating === 'poor' && "bg-[#ff0000]/5 border-[#ff0000]/40",
                    !calculations.rrRating && "bg-muted/30 border-border"
                  )}>
                    <div className="space-y-4">
                      {/* Risk Statement */}
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <DollarSign className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">You are risking</p>
                          <p className="text-2xl font-bold text-foreground">
                            ${calculations.riskAmount.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">on this trade</span>
                          </p>
                        </div>
                      </div>

                      {/* Lot Size Statement */}
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                          <Target className="h-4 w-4 text-amber-500" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Recommended lot size</p>
                          <p className="text-2xl font-bold text-foreground">
                            {calculations.isStopLossValid ? calculations.lotSize.toFixed(2) : '—'} <span className="text-sm font-normal text-muted-foreground">lots</span>
                          </p>
                        </div>
                      </div>

                      {/* RR Statement */}
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                          calculations.rrRating === 'good' && "bg-[#00ff00]/20",
                          calculations.rrRating === 'moderate' && "bg-[#ffff00]/20",
                          calculations.rrRating === 'poor' && "bg-[#ff0000]/20",
                          !calculations.rrRating && "bg-muted"
                        )}>
                          <TrendingUp className={cn(
                            "h-4 w-4",
                            getRRColor(calculations.rrRating)
                          )} />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Risk-to-Reward ratio</p>
                          <p className={cn(
                            "text-2xl font-bold transition-all duration-300",
                            getRRColor(calculations.rrRating)
                          )}>
                            {calculations.rrRatio > 0 ? `1:${calculations.rrRatio.toFixed(1)}` : '—'}
                          </p>
                        </div>
                      </div>

                      {/* Potential Profit */}
                      {calculations.rrRatio > 0 && (
                        <div className="pt-4 border-t border-border/50">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Potential profit if TP hit:</span>
                            <span className={cn(
                              "text-lg font-bold",
                              getRRColor(calculations.rrRating)
                            )}>
                              +${calculations.potentialProfit.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Trade Quality Indicator */}
                  {calculations.rrRating && (
                    <div className={cn(
                      "flex items-center justify-center gap-3 p-4 rounded-lg border transition-all duration-500",
                      calculations.rrRating === 'good' && "bg-[#00ff00]/10 border-[#00ff00]/30",
                      calculations.rrRating === 'moderate' && "bg-[#ffff00]/10 border-[#ffff00]/30",
                      calculations.rrRating === 'poor' && "bg-[#ff0000]/10 border-[#ff0000]/30"
                    )}>
                      <Shield className={cn(
                        "h-5 w-5",
                        getRRColor(calculations.rrRating)
                      )} />
                      <span className={cn(
                        "font-semibold",
                        getRRColor(calculations.rrRating)
                      )}>
                        {calculations.rrRating === 'good' && 'HIGH QUALITY SETUP'}
                        {calculations.rrRating === 'moderate' && 'MODERATE QUALITY'}
                        {calculations.rrRating === 'poor' && 'LOW QUALITY - REVIEW'}
                      </span>
                    </div>
                  )}
                </div>
              </PremiumLock>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
