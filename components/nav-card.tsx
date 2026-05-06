'use client'

import Link from 'next/link'
import { LucideIcon, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavCardProps {
  href: string
  icon: LucideIcon
  title: string
  description: string
  accentColor?: string
}

export function NavCard({ href, icon: Icon, title, description, accentColor = 'primary' }: NavCardProps) {
  const colorClasses: Record<string, string> = {
    primary: 'group-hover:text-primary group-hover:border-primary/50',
    blue: 'group-hover:text-blue-500 group-hover:border-blue-500/50',
    emerald: 'group-hover:text-emerald-500 group-hover:border-emerald-500/50',
    amber: 'group-hover:text-amber-500 group-hover:border-amber-500/50',
  }

  const iconBgClasses: Record<string, string> = {
    primary: 'bg-primary/10 group-hover:bg-primary/20',
    blue: 'bg-blue-500/10 group-hover:bg-blue-500/20',
    emerald: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
    amber: 'bg-amber-500/10 group-hover:bg-amber-500/20',
  }

  const iconClasses: Record<string, string> = {
    primary: 'text-primary',
    blue: 'text-blue-500',
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
  }

  return (
    <Link href={href} className="group block">
      <div className={cn(
        'p-4 rounded-xl border border-border bg-card transition-all duration-200',
        'hover:bg-card/80',
        colorClasses[accentColor]
      )}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
              iconBgClasses[accentColor]
            )}>
              <Icon className={cn('h-5 w-5', iconClasses[accentColor])} />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{title}</h3>
              <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 mt-2" />
        </div>
      </div>
    </Link>
  )
}
