"use client"

import { useState, useEffect } from 'react'
import { CheckSquare, Plus, Trash2, RotateCcw, Shield, Target, TrendingUp, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/header'
import { PremiumBadge, LockedOverlay } from '@/components/premium-badge'
import { usePremium } from '@/components/premium-provider'
import { Field, FieldLabel } from '@/components/ui/field'
import { toast } from 'sonner'

interface ChecklistItem {
  id: string
  label: string
  checked: boolean
  isDefault: boolean
}

const defaultItems: Omit<ChecklistItem, 'checked'>[] = [
  { id: '1', label: 'Liquidity confirmed', isDefault: true },
  { id: '2', label: 'Trend confirmed', isDefault: true },
  { id: '3', label: 'Entry valid', isDefault: true },
  { id: '4', label: 'Risk acceptable', isDefault: true },
]

export default function EntryChecklist() {
  const { isPremium } = usePremium()
  const [mounted, setMounted] = useState(false)
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [newItemLabel, setNewItemLabel] = useState('')
  const [tradeName, setTradeName] = useState('')
  const [savedChecklists, setSavedChecklists] = useState<{ name: string; items: ChecklistItem[] }[]>([])

  useEffect(() => {
    setMounted(true)
    
    const savedItems = localStorage.getItem('entry-checklist-items')
    if (savedItems) {
      setItems(JSON.parse(savedItems))
    } else {
      setItems(defaultItems.map(item => ({ ...item, checked: false })))
    }

    const savedLists = localStorage.getItem('entry-checklist-saved')
    if (savedLists) {
      setSavedChecklists(JSON.parse(savedLists))
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('entry-checklist-items', JSON.stringify(items))
    }
  }, [items, mounted])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('entry-checklist-saved', JSON.stringify(savedChecklists))
    }
  }, [savedChecklists, mounted])

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ))
  }

  const addItem = () => {
    if (!newItemLabel.trim()) {
      toast.error('Please enter a checklist item')
      return
    }

    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      label: newItemLabel.trim(),
      checked: false,
      isDefault: false,
    }

    setItems(prev => [...prev, newItem])
    setNewItemLabel('')
    toast.success('Item added')
  }

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
    toast.success('Item removed')
  }

  const resetChecklist = () => {
    setItems(prev => prev.map(item => ({ ...item, checked: false })))
    toast.success('Checklist reset')
  }

  const saveChecklist = () => {
    if (!tradeName.trim()) {
      toast.error('Please enter a trade name')
      return
    }

    setSavedChecklists(prev => [
      { name: tradeName.trim(), items: [...items] },
      ...prev.slice(0, 9)
    ])
    setTradeName('')
    toast.success('Checklist saved')
  }

  const loadChecklist = (saved: { name: string; items: ChecklistItem[] }) => {
    setItems(saved.items)
    toast.success(`Loaded: ${saved.name}`)
  }

  const checkedCount = items.filter(i => i.checked).length
  const totalCount = items.length
  const score = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0

  const getScoreColor = () => {
    if (score >= 80) return 'text-primary'
    if (score >= 60) return 'text-accent'
    if (score >= 40) return 'text-chart-3'
    return 'text-destructive'
  }

  const getScoreLabel = () => {
    if (score === 100) return 'Ready to Execute'
    if (score >= 80) return 'Almost Ready'
    if (score >= 60) return 'Proceed with Caution'
    if (score >= 40) return 'High Risk'
    return 'Not Ready'
  }

  const getScoreIcon = () => {
    if (score >= 80) return <Target className="h-5 w-5" />
    if (score >= 60) return <TrendingUp className="h-5 w-5" />
    return <AlertCircle className="h-5 w-5" />
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-chart-5/10 flex items-center justify-center">
            <CheckSquare className="h-6 w-6 text-chart-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Entry Checklist</h1>
            <p className="text-muted-foreground">Verify trade criteria before execution</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Checklist */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-chart-5" />
                  Trade Entry Checklist
                </CardTitle>
                <CardDescription>Check each criterion before entering a trade</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map(item => (
                  <div 
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                      item.checked 
                        ? 'bg-primary/5 border-primary/30' 
                        : 'bg-card border-border hover:border-muted-foreground/30'
                    }`}
                  >
                    <Checkbox
                      id={item.id}
                      checked={item.checked}
                      onCheckedChange={() => toggleItem(item.id)}
                    />
                    <label 
                      htmlFor={item.id}
                      className={`flex-1 cursor-pointer ${item.checked ? 'text-primary' : 'text-foreground'}`}
                    >
                      {item.label}
                    </label>
                    {!item.isDefault && isPremium && (
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}

                <div className="pt-4 flex gap-2">
                  <Button variant="outline" onClick={resetChecklist} className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Add Custom Items - Premium */}
            {!isPremium ? (
              <LockedOverlay>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Plus className="h-5 w-5 text-accent" />
                      Custom Items
                      <PremiumBadge />
                    </CardTitle>
                    <CardDescription>Add your own checklist criteria</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Input placeholder="New checklist item..." disabled />
                      <Button disabled>Add</Button>
                    </div>
                  </CardContent>
                </Card>
              </LockedOverlay>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Plus className="h-5 w-5 text-accent" />
                    Custom Items
                    <PremiumBadge />
                  </CardTitle>
                  <CardDescription>Add your own checklist criteria</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="New checklist item..."
                      value={newItemLabel}
                      onChange={(e) => setNewItemLabel(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addItem()}
                    />
                    <Button onClick={addItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trade Score - Premium */}
            {!isPremium ? (
              <LockedOverlay>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      Trade Ready Score
                      <PremiumBadge />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold font-mono">--%</div>
                      <div className="text-sm text-muted-foreground mt-1">Unknown</div>
                    </div>
                    <Progress value={0} className="h-3" />
                    <div className="text-sm text-center text-muted-foreground">
                      0 of 0 criteria met
                    </div>
                  </CardContent>
                </Card>
              </LockedOverlay>
            ) : (
              <Card className={score === 100 ? 'border-primary/50' : ''}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Trade Ready Score
                    <PremiumBadge />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className={`text-5xl font-bold font-mono ${getScoreColor()}`}>
                      {score}%
                    </div>
                    <div className={`flex items-center justify-center gap-2 mt-2 ${getScoreColor()}`}>
                      {getScoreIcon()}
                      <span className="text-sm font-medium">{getScoreLabel()}</span>
                    </div>
                  </div>
                  <Progress 
                    value={score} 
                    className="h-3"
                  />
                  <div className="text-sm text-center text-muted-foreground">
                    {checkedCount} of {totalCount} criteria met
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Save Checklist - Premium */}
            {!isPremium ? (
              <LockedOverlay>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      Save Per Trade
                      <PremiumBadge />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Field>
                      <FieldLabel>Trade Name</FieldLabel>
                      <Input placeholder="EUR/USD Long" disabled />
                    </Field>
                    <Button className="w-full mt-3" disabled>Save Checklist</Button>
                  </CardContent>
                </Card>
              </LockedOverlay>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Save Per Trade
                    <PremiumBadge />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Field>
                    <FieldLabel>Trade Name</FieldLabel>
                    <Input 
                      placeholder="EUR/USD Long"
                      value={tradeName}
                      onChange={(e) => setTradeName(e.target.value)}
                    />
                  </Field>
                  <Button className="w-full mt-3" onClick={saveChecklist}>
                    Save Checklist
                  </Button>

                  {savedChecklists.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm text-muted-foreground">Recent saves:</p>
                      {savedChecklists.slice(0, 5).map((saved, i) => (
                        <Button 
                          key={i}
                          variant="outline" 
                          size="sm"
                          className="w-full justify-start text-left truncate"
                          onClick={() => loadChecklist(saved)}
                        >
                          {saved.name}
                          <Badge variant="outline" className="ml-auto">
                            {saved.items.filter(i => i.checked).length}/{saved.items.length}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
