'use client'

import { useState, useEffect, useCallback } from 'react'

export type SessionType = 'london' | 'newyork' | 'overlap' | 'none'

interface SessionInfo {
  type: SessionType
  label: string
  isActive: boolean
  isKillzone: boolean
  killzoneLabel?: string
}

interface SessionTimes {
  london: { start: number; end: number }
  newyork: { start: number; end: number }
  londonKillzone: { start: number; end: number }
  nyKillzone: { start: number; end: number }
}

const SESSION_TIMES: SessionTimes = {
  london: { start: 7, end: 16 },
  newyork: { start: 12, end: 21 },
  londonKillzone: { start: 7, end: 10 },
  nyKillzone: { start: 12, end: 15 },
}

export function useSession() {
  const [currentTime, setCurrentTime] = useState<Date>(new Date())
  const [sessionInfo, setSessionInfo] = useState<SessionInfo>({
    type: 'none',
    label: 'No Active Session',
    isActive: false,
    isKillzone: false,
  })

  const getSessionInfo = useCallback((date: Date): SessionInfo => {
    const utcHour = date.getUTCHours()
    
    const isLondon = utcHour >= SESSION_TIMES.london.start && utcHour < SESSION_TIMES.london.end
    const isNewYork = utcHour >= SESSION_TIMES.newyork.start && utcHour < SESSION_TIMES.newyork.end
    const isOverlap = isLondon && isNewYork
    
    const isLondonKillzone = utcHour >= SESSION_TIMES.londonKillzone.start && utcHour < SESSION_TIMES.londonKillzone.end
    const isNYKillzone = utcHour >= SESSION_TIMES.nyKillzone.start && utcHour < SESSION_TIMES.nyKillzone.end
    
    if (isOverlap) {
      return {
        type: 'overlap',
        label: 'London / New York Overlap',
        isActive: true,
        isKillzone: isNYKillzone,
        killzoneLabel: isNYKillzone ? 'NY Open Killzone' : undefined,
      }
    }
    
    if (isLondon) {
      return {
        type: 'london',
        label: 'London Session',
        isActive: true,
        isKillzone: isLondonKillzone,
        killzoneLabel: isLondonKillzone ? 'London Open Killzone' : undefined,
      }
    }
    
    if (isNewYork) {
      return {
        type: 'newyork',
        label: 'New York Session',
        isActive: true,
        isKillzone: isNYKillzone,
        killzoneLabel: isNYKillzone ? 'NY Open Killzone' : undefined,
      }
    }
    
    return {
      type: 'none',
      label: 'No Active Session',
      isActive: false,
      isKillzone: false,
    }
  }, [])

  const getTimeUntilNextSession = useCallback((date: Date): { hours: number; minutes: number; seconds: number; label: string } => {
    const utcHour = date.getUTCHours()
    const utcMinutes = date.getUTCMinutes()
    const utcSeconds = date.getUTCSeconds()
    
    const currentMinutes = utcHour * 60 + utcMinutes
    
    let targetMinutes: number
    let label: string
    
    if (currentMinutes < SESSION_TIMES.london.start * 60) {
      targetMinutes = SESSION_TIMES.london.start * 60
      label = 'London Open'
    } else if (currentMinutes < SESSION_TIMES.newyork.start * 60) {
      targetMinutes = SESSION_TIMES.newyork.start * 60
      label = 'New York Open'
    } else if (currentMinutes < SESSION_TIMES.london.end * 60) {
      targetMinutes = SESSION_TIMES.london.end * 60
      label = 'London Close'
    } else if (currentMinutes < SESSION_TIMES.newyork.end * 60) {
      targetMinutes = SESSION_TIMES.newyork.end * 60
      label = 'New York Close'
    } else {
      targetMinutes = 24 * 60 + SESSION_TIMES.london.start * 60
      label = 'London Open'
    }
    
    let diffMinutes = targetMinutes - currentMinutes
    if (diffMinutes < 0) diffMinutes += 24 * 60
    
    const hours = Math.floor(diffMinutes / 60)
    const minutes = diffMinutes % 60
    const seconds = 60 - utcSeconds
    
    return { hours, minutes: minutes - (seconds === 60 ? 0 : 1), seconds: seconds === 60 ? 0 : seconds, label }
  }, [])

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(now)
      setSessionInfo(getSessionInfo(now))
    }
    
    updateTime()
    const interval = setInterval(updateTime, 1000)
    
    return () => clearInterval(interval)
  }, [getSessionInfo])

  return {
    currentTime,
    sessionInfo,
    getTimeUntilNextSession,
    sessionTimes: SESSION_TIMES,
  }
}
