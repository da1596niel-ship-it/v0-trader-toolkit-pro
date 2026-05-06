'use client'

import { Header } from '@/components/header'
import { PremiumLock, PremiumBadge } from '@/components/premium-lock'
import { usePremium } from '@/context/premium-context'
import { useTradeReady } from '@/hooks/use-trade-ready'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { 
  Target, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  RotateCcw,
  Save,
  History,
  Scale,
  Zap,
  Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'

const CHECKLIST_ITEMS = [
  {
    key: 'liquiditySweep' as const,
    label: 'Liquidity Sweep Confirmed',
    description: 'Price has taken out key liquidity levels',
  },
  {
    key: 'structureConfirmed' as const,
    label: 'Structure Confirmed (BOS/CHoCH)',
    description: 'Clear break of structure or change of character',
  },
  {
    key: 'sessionAligned' as const,
    label: 'Session Aligned',
    description: 'Trading during active London or NY session',
  },
  {
    key: 'riskAcceptable' as const,
    label: 'Risk Acceptable',
    description: 'Position size within risk management rules',
  },
]

export default function TradeReadyPage() {
  const { isPremium } = usePremium()
  const { 
    checklist, 
    updateChecklist, 
    resetChecklist, 
    calculateScore, 
    history,
    saveToHistory,
    weights 
  } = useTradeReady(isPremium)

  const score = calculateScore()

  const getStatusIcon = () => {
    switch (score.status) {
      case 'valid':
        return <CheckCircle2 className="h-10 w-10" />
      case 'caution':
        return <AlertTriangle className="h-10 w-10" />
      case 'avoid':
        return <XCircle className="h-10 w-10" />
    }
  }

  const handleSaveScore = () => {
    saveToHistory()
    resetChecklist()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Target className="h-6 w-6 text-amber-500" />
            Trade Ready System
          </h1>
          <p className="text-muted-foreground mt-1">
            Decision Mode Engine - Validate before entry
          </p>
        </div>

        <div className="space-y-6">
          {/* Decision Mode Display */}
          <Card className={cn(
            'relative overflow-hidden transition-all duration-500',
            score.status === 'valid' && 'border-[#00ff00]/50 shadow-[0_0_30px_rgba(0,255,0,0.15)]',
            score.status === 'caution' && 'border-[#ffff00]/50',
            score.status === 'avoid' && 'border-[#ff0000]/50'
          )}>
            {/* Animated glow effect for EXECUTE state */}
            {score.status === 'valid' && (
              <div className="absolute inset-0 bg-gradient-to-b from-[#00ff00]/5 to-transparent animate-pulse" />
            )}
            
            <CardContent className="pt-8 pb-8 relative">
              <div className="flex flex-col items-center text-center">
                {/* Score Circle */}
                <div className={cn(
                  'w-36 h-36 rounded-full flex items-center justify-center mb-6 relative transition-all duration-500',
                  score.status === 'valid' && 'bg-[#00ff00]/10',
                  score.status === 'caution' && 'bg-[#ffff00]/10',
                  score.status === 'avoid' && 'bg-[#ff0000]/10'
                )}>
                  {/* Progress ring */}
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      className="text-muted/20"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${(score.score / 100) * 402.12} 402.12`}
                      className={cn(
                        'transition-all duration-700 ease-out',
                        score.status === 'valid' && 'text-[#00ff00]',
                        score.status === 'caution' && 'text-[#ffff00]',
                        score.status === 'avoid' && 'text-[#ff0000]'
                      )}
                    />
                  </svg>
                  <div className="z-10 flex flex-col items-center">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                      Trade Ready Score
                    </span>
                    <span className={cn(
                      'text-5xl font-bold transition-colors duration-500',
                      score.status === 'valid' && 'text-[#00ff00]',
                      score.status === 'caution' && 'text-[#ffff00]',
                      score.status === 'avoid' && 'text-[#ff0000]'
                    )}>
                      {score.score}%
                    </span>
                  </div>
                </div>
                
                {/* Decision Text */}
                <div className={cn(
                  'flex items-center gap-3 mb-3 transition-all duration-500',
                  score.status === 'valid' && 'text-[#00ff00]',
                  score.status === 'caution' && 'text-[#ffff00]',
                  score.status === 'avoid' && 'text-[#ff0000]'
                )}>
                  {getStatusIcon()}
                  <span className={cn(
                    'text-3xl md:text-4xl font-black tracking-tight transition-all duration-500',
                    score.status === 'valid' && 'animate-pulse'
                  )}>
                    {score.statusLabel}
                  </span>
                </div>
                
                {/* Subtitle */}
                <p className="text-muted-foreground text-sm mb-4">
                  {score.subtitle}
                </p>

                {/* Premium: Decision Confidence */}
                {isPremium && score.status === 'valid' && score.confidence && (
                  <div className={cn(
                    'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-500',
                    score.confidence === 'high' 
                      ? 'bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/30' 
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  )}>
                    {score.confidence === 'high' ? (
                      <Zap className="h-4 w-4" />
                    ) : (
                      <Shield className="h-4 w-4" />
                    )}
                    {score.confidence === 'high' ? 'High Confidence' : 'Moderate Confidence'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Trade Checklist</CardTitle>
              <CardDescription>Confirm each condition before trading</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {CHECKLIST_ITEMS.map((item) => (
                <div 
                  key={item.key}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-lg border transition-all duration-300 cursor-pointer',
                    checklist[item.key] 
                      ? 'bg-emerald-500/10 border-emerald-500/30' 
                      : 'bg-muted/30 border-border hover:bg-muted/50'
                  )}
                  onClick={() => updateChecklist(item.key, !checklist[item.key])}
                >
                  <Checkbox
                    id={item.key}
                    checked={checklist[item.key]}
                    onCheckedChange={(checked) => updateChecklist(item.key, checked as boolean)}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <Label htmlFor={item.key} className="font-medium cursor-pointer">
                      {item.label}
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.description}
                    </p>
                    {isPremium && (
                      <p className="text-xs text-primary mt-1">
                        Weight: {weights[item.key]}%
                      </p>
                    )}
                  </div>
                  {checklist[item.key] && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  )}
                </div>
              ))}

              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  onClick={resetChecklist}
                  className="flex-1 gap-1.5"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
                {isPremium && (
                  <Button 
                    onClick={handleSaveScore}
                    className="flex-1 gap-1.5"
                  >
                    <Save className="h-4 w-4" />
                    Save Score
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Premium: Weighted Scoring */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" />
                Weighted Scoring
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>Prioritized condition weights</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                <div className="space-y-3">
                  {CHECKLIST_ITEMS.map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <span className="text-sm">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${weights[item.key]}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono text-muted-foreground w-8">
                          {weights[item.key]}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </PremiumLock>
            </CardContent>
          </Card>

          {/* Premium: Score History */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-5 w-5 text-amber-500" />
                Score History
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>Track your trade quality over time</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                {history.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No scores saved yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {history.slice(0, 10).map((entry) => (
                      <div 
                        key={entry.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
                      >
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'w-2 h-2 rounded-full',
                            entry.score >= 75 && 'bg-[#00ff00]',
                            entry.score >= 50 && entry.score < 75 && 'bg-[#ffff00]',
                            entry.score < 50 && 'bg-[#ff0000]'
                          )} />
                          <span className="text-sm font-medium">{entry.score}%</span>
                          <span className={cn(
                            'text-xs font-medium',
                            entry.status === 'EXECUTE TRADE' && 'text-[#00ff00]',
                            entry.status === 'WAIT' && 'text-[#ffff00]',
                            entry.status === 'AVOID TRADE' && 'text-[#ff0000]'
                          )}>
                            {entry.status}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </PremiumLock>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
