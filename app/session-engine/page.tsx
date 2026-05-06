'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/header'
import { PremiumLock, PremiumBadge } from '@/components/premium-lock'
import { usePremium } from '@/context/premium-context'
import { useSession } from '@/hooks/use-session'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Clock, Globe, Timer, Zap, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SessionEnginePage() {
  const { isPremium } = usePremium()
  const { currentTime, sessionInfo, getTimeUntilNextSession, sessionTimes } = useSession()
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0, label: '' })
  const [showAlert, setShowAlert] = useState(false)

  useEffect(() => {
    setCountdown(getTimeUntilNextSession(currentTime))
  }, [currentTime, getTimeUntilNextSession])

  // Session start alert for premium
  useEffect(() => {
    if (isPremium && sessionInfo.isActive) {
      const utcMinutes = currentTime.getUTCHours() * 60 + currentTime.getUTCMinutes()
      const londonStart = sessionTimes.london.start * 60
      const nyStart = sessionTimes.newyork.start * 60
      
      if (utcMinutes === londonStart || utcMinutes === nyStart) {
        setShowAlert(true)
        setTimeout(() => setShowAlert(false), 5000)
      }
    }
  }, [currentTime, isPremium, sessionInfo.isActive, sessionTimes])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    })
  }

  const formatUTCTime = (date: Date) => {
    return date.toISOString().substring(11, 19)
  }

  const getSessionColor = (type: string) => {
    switch (type) {
      case 'london': return 'blue'
      case 'newyork': return 'emerald'
      case 'overlap': return 'purple'
      default: return 'muted'
    }
  }

  const sessions = [
    { 
      name: 'London', 
      start: sessionTimes.london.start, 
      end: sessionTimes.london.end,
      killzoneStart: sessionTimes.londonKillzone.start,
      killzoneEnd: sessionTimes.londonKillzone.end,
      color: 'blue',
      isActive: sessionInfo.type === 'london' || sessionInfo.type === 'overlap'
    },
    { 
      name: 'New York', 
      start: sessionTimes.newyork.start, 
      end: sessionTimes.newyork.end,
      killzoneStart: sessionTimes.nyKillzone.start,
      killzoneEnd: sessionTimes.nyKillzone.end,
      color: 'emerald',
      isActive: sessionInfo.type === 'newyork' || sessionInfo.type === 'overlap'
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Premium Alert */}
      {showAlert && isPremium && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top">
          <div className="px-4 py-3 rounded-lg bg-primary text-primary-foreground shadow-lg flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="font-medium">Session is now active!</span>
          </div>
        </div>
      )}
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Clock className="h-6 w-6 text-blue-500" />
            Session Engine
          </h1>
          <p className="text-muted-foreground mt-1">
            Track market sessions and trading killzones
          </p>
        </div>

        <div className="space-y-6">
          {/* Current Time */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-500" />
                Current Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Local</p>
                  <p className="text-2xl font-mono font-bold">{formatTime(currentTime)}</p>
                </div>
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">UTC</p>
                  <p className="text-2xl font-mono font-bold text-blue-500">{formatUTCTime(currentTime)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Session */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Active Session</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={cn(
                'p-4 rounded-lg border flex items-center gap-4',
                sessionInfo.type === 'none' && 'bg-muted/50 border-border',
                sessionInfo.type === 'london' && 'bg-blue-500/10 border-blue-500/30',
                sessionInfo.type === 'newyork' && 'bg-emerald-500/10 border-emerald-500/30',
                sessionInfo.type === 'overlap' && 'bg-purple-500/10 border-purple-500/30'
              )}>
                <div className={cn(
                  'w-4 h-4 rounded-full',
                  sessionInfo.isActive && 'animate-pulse',
                  sessionInfo.type === 'none' && 'bg-muted-foreground',
                  sessionInfo.type === 'london' && 'bg-blue-500',
                  sessionInfo.type === 'newyork' && 'bg-emerald-500',
                  sessionInfo.type === 'overlap' && 'bg-purple-500'
                )} />
                <div className="flex-1">
                  <p className={cn(
                    'font-semibold',
                    sessionInfo.type === 'london' && 'text-blue-500',
                    sessionInfo.type === 'newyork' && 'text-emerald-500',
                    sessionInfo.type === 'overlap' && 'text-purple-500'
                  )}>
                    {sessionInfo.label}
                  </p>
                  {sessionInfo.isKillzone && (
                    <p className="text-sm text-amber-500 flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      {sessionInfo.killzoneLabel}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Session Schedule (UTC)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sessions.map((session) => (
                <div 
                  key={session.name}
                  className={cn(
                    'p-4 rounded-lg border transition-all',
                    session.isActive 
                      ? `bg-${session.color}-500/10 border-${session.color}-500/30` 
                      : 'bg-muted/30 border-border'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-3 h-3 rounded-full',
                        session.isActive && 'animate-pulse',
                        session.color === 'blue' && 'bg-blue-500',
                        session.color === 'emerald' && 'bg-emerald-500'
                      )} />
                      <span className="font-medium">{session.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground font-mono">
                      {session.start.toString().padStart(2, '0')}:00 - {session.end.toString().padStart(2, '0')}:00
                    </span>
                  </div>
                  {isPremium && (
                    <div className="mt-2 ml-6 text-xs text-muted-foreground">
                      Killzone: {session.killzoneStart.toString().padStart(2, '0')}:00 - {session.killzoneEnd.toString().padStart(2, '0')}:00
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Premium: Countdown Timer */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Timer className="h-5 w-5 text-amber-500" />
                Session Countdown
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>Time until next session event</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-2">{countdown.label}</p>
                  <div className="flex items-center justify-center gap-2">
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 min-w-[70px]">
                      <p className="text-3xl font-mono font-bold text-amber-500">
                        {countdown.hours.toString().padStart(2, '0')}
                      </p>
                      <p className="text-xs text-muted-foreground">Hours</p>
                    </div>
                    <span className="text-2xl text-muted-foreground">:</span>
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 min-w-[70px]">
                      <p className="text-3xl font-mono font-bold text-amber-500">
                        {countdown.minutes.toString().padStart(2, '0')}
                      </p>
                      <p className="text-xs text-muted-foreground">Minutes</p>
                    </div>
                    <span className="text-2xl text-muted-foreground">:</span>
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 min-w-[70px]">
                      <p className="text-3xl font-mono font-bold text-amber-500">
                        {countdown.seconds.toString().padStart(2, '0')}
                      </p>
                      <p className="text-xs text-muted-foreground">Seconds</p>
                    </div>
                  </div>
                </div>
              </PremiumLock>
            </CardContent>
          </Card>

          {/* Premium: Killzone Highlights */}
          <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500" />
                Killzone Status
                {!isPremium && <PremiumBadge />}
              </CardTitle>
              <CardDescription>High probability trading windows</CardDescription>
            </CardHeader>
            <CardContent>
              <PremiumLock>
                <div className="space-y-3">
                  <div className={cn(
                    'p-4 rounded-lg border',
                    sessionInfo.isKillzone && sessionInfo.killzoneLabel?.includes('London')
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : 'bg-muted/30 border-border'
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {sessionInfo.isKillzone && sessionInfo.killzoneLabel?.includes('London') && (
                          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        )}
                        <span className="font-medium">London Open</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-mono">07:00 - 10:00 UTC</span>
                    </div>
                  </div>
                  <div className={cn(
                    'p-4 rounded-lg border',
                    sessionInfo.isKillzone && sessionInfo.killzoneLabel?.includes('NY')
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : 'bg-muted/30 border-border'
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {sessionInfo.isKillzone && sessionInfo.killzoneLabel?.includes('NY') && (
                          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        )}
                        <span className="font-medium">New York Open</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-mono">12:00 - 15:00 UTC</span>
                    </div>
                  </div>
                </div>
              </PremiumLock>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
