'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { usePremium } from '@/context/premium-context'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu'
import { 
  ChevronLeft, 
  Menu, 
  Crown, 
  Home,
  Calculator,
  Clock,
  BookOpen,
  Target
} from 'lucide-react'

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/risk-calculator', label: 'Risk Calculator', icon: Calculator },
  { href: '/session-engine', label: 'Session Engine', icon: Clock },
  { href: '/trade-journal', label: 'Trade Journal', icon: BookOpen },
  { href: '/trade-ready', label: 'Trade Ready', icon: Target },
]

export function Header() {
  const pathname = usePathname()
  const { isPremium, togglePremium } = usePremium()
  const isHome = pathname === '/'
  
  const currentPage = navItems.find(item => item.href === pathname)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {!isHome && (
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
          )}
          
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">TT</span>
            </div>
            {isHome && (
              <span className="font-semibold text-sm hidden sm:inline">Trader Toolkit Pro</span>
            )}
          </Link>
          
          {!isHome && currentPage && (
            <span className="text-sm text-muted-foreground hidden sm:inline">
              / {currentPage.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isPremium ? "default" : "outline"}
            size="sm"
            onClick={togglePremium}
            className="gap-1.5 text-xs"
          >
            <Crown className={`h-3.5 w-3.5 ${isPremium ? 'text-primary-foreground' : 'text-amber-500'}`} />
            <span className="hidden sm:inline">{isPremium ? 'Premium' : 'Free'}</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Menu className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link href={item.href} className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                )
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={togglePremium} className="flex items-center gap-2">
                <Crown className={`h-4 w-4 ${isPremium ? 'text-amber-500' : 'text-muted-foreground'}`} />
                {isPremium ? 'Switch to Free' : 'Unlock Premium'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
