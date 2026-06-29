import { useState } from 'react'
import {
  AppShell,
  SidebarProvider,
  SidebarTrigger,
  ChromeHeader,
  TooltipProvider,
  Button,
  Input,
  Select,
  Checkbox,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  Alert,
  Empty,
  ScrollArea,
  FieldLabel,
} from '@qijenchen/design-system'
import { Save, Trash2, FileDown, Plane, Utensils } from 'lucide-react'
import type { CountryRate, Trip, TripExpense } from './types'
import { loadRates, loadTrips, loadExpenses, saveRates, saveTrips, saveExpenses, generateId } from './data'
import AppSidebar, { NAV } from './AppSidebar'
import CalculatorPage from './CalculatorPage'
import HistoryPage from './HistoryPage'
import SettingsPage from './SettingsPage'

function PageHeader({ title }: { title: string }) {
  return (
    <ChromeHeader className="bg-surface">
      <SidebarTrigger />
      <h1 className="text-body-lg font-medium flex-1 truncate">{title}</h1>
    </ChromeHeader>
  )
}

export default function App() {
  const [activeId, setActiveId] = useState('calculator')
  const current = NAV.find((n) => n.id === activeId) ?? NAV[0]

  return (
    <TooltipProvider delayDuration={500} skipDelayDuration={300}>
      <SidebarProvider activeId={activeId} onActiveChange={setActiveId}>
        <AppShell
          layout="primary-sidebar"
          sidebar={<AppSidebar />}
          header={<PageHeader title={current.label} />}
        >
          {activeId === 'calculator' && <CalculatorPage />}
          {activeId === 'history' && <HistoryPage />}
          {activeId === 'settings' && <SettingsPage />}
        </AppShell>
      </SidebarProvider>
    </TooltipProvider>
  )
}
