"use client"

import Link from 'next/link'
import { Calculator, Clock, BookOpen, CheckSquare, ArrowRight, Crown } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/header'
import { usePremium } from '@/components/premium-provider'

const features = [
  {
    title: 'Risk Calculator',
    description: 'Calculate position size and risk amount based on your account balance',
    icon: Calculator,
    href: '/risk-calculator',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    premiumFeatures: ['Lot size calculator', 'Position sizing', 'R:R preview'],
  },
  {
    title: 'Session Engine',
    description: 'Track trading sessions and optimal entry windows',
    icon: Clock,
    href: '/session-engine',
    color: 'text-chart-2',
    bgColor: 'bg-chart-2/10',
    premiumFeatures: ['Countdown timer', 'Kill zones', 'Session alerts'],
  },
  {
    title: 'Trade Journal',
    description: 'Log and analyze your trades to improve performance',
    icon: BookOpen,
    href: '/trade-journal',
    color: 'text-accent',
    bgColor: 'bg-accent/10',
    premiumFeatures: ['Auto P/L tracking', 'Win rate stats', 'Edit trades'],
  },
  {
    title: 'Entry Checklist',
    description: 'Ensure every trade meets your criteria before execution',
    icon: CheckSquare,
    href: '/entry-checklist',
    color: 'text-chart-5',
    bgColor: 'bg-chart-5/10',
    premiumFeatures: ['Save per trade', 'Custom items', 'Trade score'],
  },
]

export default function Home() {
  const { isPremium } = usePremium()

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-3 text-balance">
            Your Complete Trading Execution System
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Professional tools to manage risk, track sessions, journal trades, and execute with confidence
          </p>
          
          {!isPremium && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
              <Crown className="h-4 w-4 text-accent" />
              <span className="text-sm text-accent">Unlock Premium for advanced features</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Link key={feature.href} href={feature.href}>
                <Card className="h-full hover:border-primary/50 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 group cursor-pointer bg-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center`}>
                        <Icon className={`h-6 w-6 ${feature.color}`} />
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                    <CardTitle className="text-xl mt-4">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {feature.premiumFeatures.map((pf) => (
                        <Badge 
                          key={pf} 
                          variant="outline" 
                          className={`text-xs ${isPremium ? 'border-primary/30 text-primary' : 'border-muted text-muted-foreground'}`}
                        >
                          {!isPremium && <Crown className="h-3 w-3 mr-1" />}
                          {pf}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-4 px-6 py-3 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm text-muted-foreground">Free Features Active</span>
            </div>
            {isPremium && (
              <>
                <div className="w-px h-4 bg-border" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-sm text-accent">Premium Unlocked</span>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
