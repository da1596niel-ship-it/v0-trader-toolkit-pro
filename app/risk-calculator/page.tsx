"use client"

import { useState, useEffect } from 'react'
import { Calculator, DollarSign, Percent, Target, TrendingUp, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/header'
import { PremiumBadge, LockedOverlay } from '@/components/premium-badge'
import { usePremium } from '@/components/premium-provider'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'

export default function RiskCalculator() {
  const { isPremium } = usePremium()
  const [accountBalance, setAccountBalance] = useState('')
  const [riskPercent, setRiskPercent] = useState('')
  const [stopLossPips, setStopLossPips] = useState('')
  const [pipValue, setPipValue] = useState('10')
  const [takeProfitPips, setTakeProfitPips] = useState('')

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('risk-calculator-data')
    if (saved) {
      const data = JSON.parse(saved)
      setAccountBalance(data.accountBalance || '')
      setRiskPercent(data.riskPercent || '')
      setStopLossPips(data.stopLossPips || '')
      setPipValue(data.pipValue || '10')
      setTakeProfitPips(data.takeProfitPips || '')
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('risk-calculator-data', JSON.stringify({
        accountBalance,
        riskPercent,
        stopLossPips,
        pipValue,
        takeProfitPips,
      }))
    }
  }, [accountBalance, riskPercent, stopLossPips, pipValue, takeProfitPips, mounted])

  const balance = parseFloat(accountBalance) || 0
  const risk = parseFloat(riskPercent) || 0
  const riskAmount = (balance * risk) / 100
  const slPips = parseFloat(stopLossPips) || 0
  const pipVal = parseFloat(pipValue) || 10
  const tpPips = parseFloat(takeProfitPips) || 0

  const lotSize = slPips > 0 ? riskAmount / (slPips * pipVal) : 0
  const positionSize = lotSize * 100000
  const riskRewardRatio = slPips > 0 && tpPips > 0 ? tpPips / slPips : 0
  const potentialProfit = riskRewardRatio * riskAmount

  if (!mounted) return null

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Calculator className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Risk Calculator</h1>
            <p className="text-muted-foreground">Calculate your position size and risk exposure</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Free Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Basic Risk Calculator
              </CardTitle>
              <CardDescription>Calculate risk amount based on account balance</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="balance">Account Balance ($)</FieldLabel>
                  <Input
                    id="balance"
                    type="number"
                    placeholder="10000"
                    value={accountBalance}
                    onChange={(e) => setAccountBalance(e.target.value)}
                    className="font-mono"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="risk">Risk Percentage (%)</FieldLabel>
                  <Input
                    id="risk"
                    type="number"
                    placeholder="1"
                    value={riskPercent}
                    onChange={(e) => setRiskPercent(e.target.value)}
                    className="font-mono"
                    step="0.1"
                    min="0"
                    max="100"
                  />
                </Field>
              </FieldGroup>

              <Separator className="my-6" />

              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Risk Amount</span>
                  <span className="text-2xl font-bold text-primary font-mono">
                    ${riskAmount.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Maximum amount you should risk on this trade
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Premium Section */}
          <div className="space-y-6">
            {!isPremium ? (
              <LockedOverlay>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="h-5 w-5 text-accent" />
                      Position Sizing
                      <PremiumBadge />
                    </CardTitle>
                    <CardDescription>Calculate lot size based on stop loss</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Stop Loss (Pips)</FieldLabel>
                        <Input type="number" placeholder="20" disabled />
                      </Field>
                      <Field>
                        <FieldLabel>Pip Value ($)</FieldLabel>
                        <Input type="number" placeholder="10" disabled />
                      </Field>
                    </FieldGroup>
                    <div className="mt-4 p-4 rounded-lg bg-muted">
                      <div className="text-sm text-muted-foreground">Suggested Lot Size</div>
                      <div className="text-2xl font-bold font-mono">0.00</div>
                    </div>
                  </CardContent>
                </Card>
              </LockedOverlay>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="h-5 w-5 text-accent" />
                    Position Sizing
                    <PremiumBadge />
                  </CardTitle>
                  <CardDescription>Calculate lot size based on stop loss</CardDescription>
                </CardHeader>
                <CardContent>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="sl">Stop Loss (Pips)</FieldLabel>
                      <Input
                        id="sl"
                        type="number"
                        placeholder="20"
                        value={stopLossPips}
                        onChange={(e) => setStopLossPips(e.target.value)}
                        className="font-mono"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="pipval">Pip Value ($)</FieldLabel>
                      <Input
                        id="pipval"
                        type="number"
                        placeholder="10"
                        value={pipValue}
                        onChange={(e) => setPipValue(e.target.value)}
                        className="font-mono"
                      />
                    </Field>
                  </FieldGroup>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
                      <div className="text-sm text-muted-foreground">Lot Size</div>
                      <div className="text-2xl font-bold text-accent font-mono">
                        {lotSize.toFixed(2)}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <div className="text-sm text-muted-foreground">Position Size</div>
                      <div className="text-2xl font-bold font-mono">
                        {positionSize.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {!isPremium ? (
              <LockedOverlay>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      Risk-to-Reward
                      <PremiumBadge />
                    </CardTitle>
                    <CardDescription>Preview your potential profit</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Field>
                      <FieldLabel>Take Profit (Pips)</FieldLabel>
                      <Input type="number" placeholder="40" disabled />
                    </Field>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-muted">
                        <div className="text-sm text-muted-foreground">R:R Ratio</div>
                        <div className="text-2xl font-bold font-mono">1:0</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted">
                        <div className="text-sm text-muted-foreground">Potential Profit</div>
                        <div className="text-2xl font-bold text-primary font-mono">$0</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </LockedOverlay>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Risk-to-Reward
                    <PremiumBadge />
                  </CardTitle>
                  <CardDescription>Preview your potential profit</CardDescription>
                </CardHeader>
                <CardContent>
                  <Field>
                    <FieldLabel htmlFor="tp">Take Profit (Pips)</FieldLabel>
                    <Input
                      id="tp"
                      type="number"
                      placeholder="40"
                      value={takeProfitPips}
                      onChange={(e) => setTakeProfitPips(e.target.value)}
                      className="font-mono"
                    />
                  </Field>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                      <div className="text-sm text-muted-foreground">R:R Ratio</div>
                      <div className="text-2xl font-bold text-primary font-mono">
                        1:{riskRewardRatio.toFixed(1)}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                      <div className="text-sm text-muted-foreground">Potential Profit</div>
                      <div className="text-2xl font-bold text-primary font-mono">
                        ${potentialProfit.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 rounded-lg bg-muted flex items-start gap-2">
                    <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <p className="text-xs text-muted-foreground">
                      A 1:{riskRewardRatio.toFixed(1)} R:R means you could profit ${potentialProfit.toFixed(2)} while risking ${riskAmount.toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
