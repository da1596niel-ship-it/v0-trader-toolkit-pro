'use client'

import { useSession } from '@/hooks/use-session'
import { cn } from '@/lib/utils'

interface SessionBadgeProps {
  compact?: boolean
}

export function SessionBadge({ compact = false }: SessionBadgeProps) {
  const { sessionInfo } = useSession()

  const getSessionColor = () => {
    if (sessionInfo.isKillzone) return 'bg-amber-500'
    switch (sessionInfo.type) {
      case 'london':
        return 'bg-blue-500'
      case 'newyork':
        return 'bg-emerald-500'
      case 'overlap':
        return 'bg-purple-500'
      default:
        return 'bg-muted'
    }
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className={cn('w-2 h-2 rounded-full animate-pulse', getSessionColor())} />
        <span className="text-xs text-muted-foreground">
          {sessionInfo.isKillzone ? sessionInfo.killzoneLabel : sessionInfo.label}
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
      <div className={cn('w-3 h-3 rounded-full', getSessionColor(), sessionInfo.isActive && 'animate-pulse')} />
      <div>
        <p className="text-sm font-medium">
          {sessionInfo.isKillzone ? sessionInfo.killzoneLabel : sessionInfo.label}
        </p>
        {sessionInfo.isKillzone && (
          <p className="text-xs text-muted-foreground">{sessionInfo.label}</p>
        )}
      </div>
    </div>
  )
}
