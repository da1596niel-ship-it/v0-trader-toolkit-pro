"use client"

import { useState, useEffect } from 'react'
import { Clock, Globe, Zap, Bell, Timer } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Header } from '@/components/header'
import { PremiumBadge, LockedOverlay } from '@/components/premium-badge'
import { usePremium } from '@/components/premium-provider'

interface Session {
  name: string
  start: number
  end: number
  color: string
  killZoneStart?: number
  killZoneEnd?: number
}

const sessions: Session[] = [
  { 
    name: 'London', 
    start: 7, 
    end: 16, 
    color: 'bg-chart-2',
    killZoneStart: 7,
    killZoneEnd: 10
  },
  { 
    name: 'New York', 
    start: 12, 
    end: 21, 
    color: 'bg-primary',
    killZoneStart: 12,
    killZoneEnd: 15
  },
]

function formatTime(hours: number, minutes: number, seconds: number): string {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function getTimeUntil(targetHour: number, currentHour: number, currentMinutes: number, currentSeconds: number): { hours: number; minutes: number; seconds: number } {
  let hoursUntil = targetHour - currentHour
  let minutesUntil = 60 - currentMinutes
  let secondsUntil = 60 - currentSeconds

  if (secondsUntil === 60) {
    secondsUntil = 0
  } else {
    minutesUntil -= 1
  }

  if (minutesUntil === 60) {
    minutesUntil = 0
  } else {
    hoursUntil -= 1
  }

  if (hoursUntil < 0) {
    hoursUntil += 24
  }

  return { hours: hoursUntil, minutes: minutesUntil, seconds: secondsUntil }
}

export default function SessionEngine() {
  const { isPremium } = usePremium()
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setCurrentTime(new Date())
    
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  if (!mounted || !currentTime) return null

  const utcHours = currentTime.getUTCHours()
  const utcMinutes = currentTime.getUTCMinutes()
  const utcSeconds = currentTime.getUTCSeconds()

  const activeSessions = sessions.filter(session => {
    if (session.end > session.start) {
      return utcHours >= session.start && utcHours < session.end
    } else {
      return utcHours >= session.start || utcHours < session.end
    }
  })

  const activeKillZones = sessions.filter(session => {
    if (session.killZoneStart !== undefined && session.killZoneEnd !== undefined) {
      return utcHours >= session.killZoneStart && utcHours < session.killZoneEnd
    }
    return false
  })

  const getSessionProgress = (session: Session): number => {
    if (!activeSessions.includes(session)) return 0
    const duration = session.end - session.start
    const elapsed = utcHours - session.start + utcMinutes / 60
    return Math.min(100, (elapsed / duration) * 100)
  }

  const getTimeUntilSession = (session: Session) => {
    if (activeSessions.includes(session)) return null
    return getTimeUntil(session.start, utcHours, utcMinutes, utcSeconds)
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
            <Clock className="h-6 w-6 text-chart-2" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Session Engine</h1>
            <p className="text-muted-foreground">Track trading sessions and kill zones</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Time */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5 text-chart-2" />
                Current UTC Time
              </CardTitle>
              <CardDescription>Universal Coordinated Time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold font-mono text-foreground tracking-wider">
                {formatTime(utcHours, utcMinutes, utcSeconds)}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {currentTime.toUTCString().split(' ').slice(0, 4).join(' ')}
              </p>
            </CardContent>
          </Card>

          {/* Active Sessions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Session Status
              </CardTitle>
              <CardDescription>Currently active trading sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {activeSessions.length > 0 ? (
                <div className="space-y-3">
                  {activeSessions.map(session => (
                    <div key={session.name} className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${session.color} animate-pulse`} />
                      <span className="font-medium">{session.name}</span>
                      <Badge variant="outline" className="ml-auto border-primary/30 text-primary">
                        Active
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">No sessions active</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Next: London opens at 07:00 UTC
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Session Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {sessions.map(session => {
            const isActive = activeSessions.includes(session)
            const timeUntil = getTimeUntilSession(session)
            const progress = getSessionProgress(session)
            const isInKillZone = activeKillZones.includes(session)

            return (
              <Card key={session.name} className={isActive ? 'border-primary/50' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${session.color} ${isActive ? 'animate-pulse' : 'opacity-50'}`} />
                      {session.name} Session
                    </CardTitle>
                    {isActive ? (
                      <Badge className="bg-primary text-primary-foreground">Active</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Closed</Badge>
                    )}
                  </div>
                  <CardDescription>
                    {String(session.start).padStart(2, '0')}:00 - {String(session.end).padStart(2, '0')}:00 UTC
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isActive && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Session Progress</span>
                        <span className="font-mono">{progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  )}

                  {/* Premium Features */}
                  {!isPremium ? (
                    <LockedOverlay>
                      <div className="space-y-3">
                        <div className="p-3 rounded-lg bg-muted">
                          <div className="flex items-center gap-2 mb-1">
                            <Timer className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Countdown</span>
                            <PremiumBadge className="ml-auto" />
                          </div>
                          <div className="text-xl font-mono">--:--:--</div>
                        </div>
                        <div className="p-3 rounded-lg bg-muted">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Kill Zone</span>
                            <PremiumBadge className="ml-auto" />
                          </div>
                        </div>
                      </div>
                    </LockedOverlay>
                  ) : (
                    <div className="space-y-3">
                      {!isActive && timeUntil && (
                        <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                          <div className="flex items-center gap-2 mb-1">
                            <Timer className="h-4 w-4 text-accent" />
                            <span className="text-sm text-muted-foreground">Opens in</span>
                          </div>
                          <div className="text-2xl font-bold font-mono text-accent">
                            {formatTime(timeUntil.hours, timeUntil.minutes, timeUntil.seconds)}
                          </div>
                        </div>
                      )}

                      {session.killZoneStart !== undefined && (
                        <div className={`p-3 rounded-lg ${isInKillZone ? 'bg-destructive/10 border border-destructive/30' : 'bg-muted'}`}>
                          <div className="flex items-center gap-2">
                            <Zap className={`h-4 w-4 ${isInKillZone ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
                            <span className="text-sm">
                              Kill Zone: {String(session.killZoneStart).padStart(2, '0')}:00 - {String(session.killZoneEnd).padStart(2, '0')}:00
                            </span>
                            {isInKillZone && (
                              <Badge className="ml-auto bg-destructive text-destructive-foreground">
                                <Bell className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Premium Alert Section */}
        {isPremium && activeKillZones.length > 0 && (
          <Card className="mt-6 border-destructive/50 bg-destructive/5">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-destructive animate-pulse" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Kill Zone Alert</p>
                  <p className="text-sm text-muted-foreground">
                    {activeKillZones.map(s => s.name).join(' & ')} kill zone{activeKillZones.length > 1 ? 's are' : ' is'} currently active!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
