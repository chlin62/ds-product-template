import { useState, useEffect, useCallback } from 'react'
import {
  AppShell,
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  ChromeHeader,
  TooltipProvider,
  Avatar,
  ItemAvatar,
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
import {
  Calculator,
  List,
  Settings,
  Plane,
  Utensils,
  Save,
  Trash2,
  FileDown,
} from 'lucide-react'

/* ── Types ── */
interface CountryRate {
  country_code: string
  country_name: string
  full_day_rate: number
  breakfast_deduction: number
  lunch_deduction: number
  dinner_deduction: number
}

interface Trip {
  id: string
  trip_number: string
  country_code: string
  country_name: string
  start_date: string
  end_date: string
  created_at: string
}

interface TripExpense {
  id: string
  trip_id: string
  expense_date: string
  breakfast: boolean
  lunch: boolean
  dinner: boolean
  daily_rate: number
  calculated_amount: number
}

/* ── Default rates ── */
const DEFAULT_RATES: CountryRate[] = [
  { country_code: 'DE', country_name: 'Germany', full_day_rate: 28, breakfast_deduction: 5.6, lunch_deduction: 11.2, dinner_deduction: 11.2 },
  { country_code: 'FR', country_name: 'France', full_day_rate: 42, breakfast_deduction: 8.4, lunch_deduction: 16.8, dinner_deduction: 16.8 },
  { country_code: 'JP', country_name: 'Japan', full_day_rate: 55, breakfast_deduction: 11, lunch_deduction: 22, dinner_deduction: 22 },
  { country_code: 'US', country_name: 'United States', full_day_rate: 59, breakfast_deduction: 11.8, lunch_deduction: 23.6, dinner_deduction: 23.6 },
  { country_code: 'CN', country_name: 'China', full_day_rate: 35, breakfast_deduction: 7, lunch_deduction: 14, dinner_deduction: 14 },
  { country_code: 'GB', country_name: 'United Kingdom', full_day_rate: 40, breakfast_deduction: 8, lunch_deduction: 16, dinner_deduction: 16 },
  { country_code: 'KR', country_name: 'South Korea', full_day_rate: 48, breakfast_deduction: 9.6, lunch_deduction: 19.2, dinner_deduction: 19.2 },
  { country_code: 'TW', country_name: 'Taiwan', full_day_rate: 38, breakfast_deduction: 7.6, lunch_deduction: 15.2, dinner_deduction: 15.2 },
]

const LS_KEYS = {
  rates: 'expense_rates',
  trips: 'expense_trips',
  expenses: 'expense_expenses',
}

/* ── Local storage helpers ── */
function loadRates(): CountryRate[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.rates)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return DEFAULT_RATES
}
function saveRates(rates: CountryRate[]) {
  localStorage.setItem(LS_KEYS.rates, JSON.stringify(rates))
}

function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.trips)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}
function saveTrips(trips: Trip[]) {
  localStorage.setItem(LS_KEYS.trips, JSON.stringify(trips))
}

function loadExpenses(): TripExpense[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.expenses)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}
function saveExpenses(expenses: TripExpense[]) {
  localStorage.setItem(LS_KEYS.expenses, JSON.stringify(expenses))
}

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const NAV = [
  { id: 'calculator', label: '計算機', icon: Calculator },
  { id: 'history', label: '歷史紀錄', icon: List },
  { id: 'settings', label: '國家設定', icon: Settings },
] as const

function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 min-w-0 group-data-[collapsible=icon]:justify-center">
          <Avatar alt="Expense Tool" size={24} shape="square" color="blue" solid />
          <span className="text-body-lg font-medium truncate group-data-[collapsible=icon]:hidden">
            出差日支費
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map(({ id, label, icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton id={id} startIcon={icon} tooltip={label}>
                    {label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <div role="group" aria-label="當前使用者">
                <ItemAvatar alt="User" color="blue" />
                <span data-sidebar="menu-label" className="min-w-0 flex-1 truncate">使用者</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

function PageHeader({ title, rightSlot }: { title: string; rightSlot?: React.ReactElement }) {
  return (
    <ChromeHeader className="bg-surface">
      <SidebarTrigger />
      <h1 className="text-body-lg font-medium flex-1 truncate">{title}</h1>
      {rightSlot}
    </ChromeHeader>
  )
}

function CalculatorPage() {
  const [tripNumber, setTripNumber] = useState('')
  const [countryCode, setCountryCode] = useState('DE')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [countries] = useState<CountryRate[]>(loadRates)
  const [expenses, setExpenses] = useState<TripExpense[]>([])
  const [savedTrip, setSavedTrip] = useState<Trip | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const generateDays = useCallback(() => {
    if (!startDate || !endDate) return
    const rate = countries.find((c) => c.country_code === countryCode)
    if (!rate) return

    const start = new Date(startDate)
    const end = new Date(endDate)
    const days: TripExpense[] = []
    let current = new Date(start)
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0]
      const existing = expenses.find((e) => e.expense_date === dateStr)
      days.push({
        id: existing?.id ?? generateId(),
        trip_id: existing?.trip_id ?? '',
        expense_date: dateStr,
        breakfast: existing?.breakfast ?? false,
        lunch: existing?.lunch ?? false,
        dinner: existing?.dinner ?? false,
        daily_rate: rate.full_day_rate,
        calculated_amount: existing?.calculated_amount ?? rate.full_day_rate,
      })
      current.setDate(current.getDate() + 1)
    }
    setExpenses(days)
  }, [startDate, endDate, countryCode, countries])

  useEffect(() => {
    generateDays()
  }, [generateDays])

  const toggleMeal = (index: number, meal: 'breakfast' | 'lunch' | 'dinner') => {
    const rate = countries.find((c) => c.country_code === countryCode)
    if (!rate) return

    const next = expenses.map((e, i) => {
      if (i !== index) return e
      const updated = { ...e, [meal]: !e[meal] }
      let amount = rate.full_day_rate
      if (updated.breakfast) amount -= rate.breakfast_deduction
      if (updated.lunch) amount -= rate.lunch_deduction
      if (updated.dinner) amount -= rate.dinner_deduction
      return { ...updated, calculated_amount: Math.max(0, amount) }
    })
    setExpenses(next)
  }

  const totalAmount = expenses.reduce((sum, e) => sum + e.calculated_amount, 0)

  const handleSave = () => {
    if (!tripNumber || !startDate || !endDate || expenses.length === 0) {
      setError('請填寫所有必要欄位')
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)

    const tripId = generateId()
    const trip: Trip = {
      id: tripId,
      trip_number: tripNumber,
      country_code: countryCode,
      country_name: countries.find((c) => c.country_code === countryCode)?.country_name ?? 'Germany',
      start_date: startDate,
      end_date: endDate,
      created_at: new Date().toISOString(),
    }

    const expenseRows = expenses.map((e) => ({
      ...e,
      trip_id: tripId,
    }))

    const allTrips = [trip, ...loadTrips()]
    const allExpenses = [...expenseRows, ...loadExpenses()]
    saveTrips(allTrips)
    saveExpenses(allExpenses)

    setSavedTrip(trip)
    setSuccess('出差費用已儲存')
    setLoading(false)
  }

  const handleReset = () => {
    setTripNumber('')
    setStartDate('')
    setEndDate('')
    setExpenses([])
    setSavedTrip(null)
    setError(null)
    setSuccess(null)
  }

  const handleExport = () => {
    if (expenses.length === 0) return
    const country = countries.find((c) => c.country_code === countryCode)
    const lines = [
      `出差單號,${tripNumber}`,
      `國家,${country?.country_name ?? ''} (${countryCode})`,
      `期間,${startDate} ~ ${endDate}`,
      `總計,€${totalAmount.toFixed(2)}`,
      '',
      '日期,日費,早餐,午餐,晚餐,計算金額',
      ...expenses.map((e) =>
        `${e.expense_date},${e.daily_rate},${e.breakfast ? 'Y' : 'N'},${e.lunch ? 'Y' : 'N'},${e.dinner ? 'Y' : 'N'},${e.calculated_amount.toFixed(2)}`
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${tripNumber || 'expense'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const country = countries.find((c) => c.country_code === countryCode)
  const selectOptions = countries.map((c) => ({ value: c.country_code, label: c.country_name }))

  return (
    <div className="px-[var(--layout-space-loose)] py-[var(--layout-space-tight)] space-y-6 max-w-5xl">
      {error && <Alert variant="error" title="錯誤">{error}</Alert>}
      {success && <Alert variant="success" title="成功">{success}</Alert>}

      <div className="rounded-lg border border-divider bg-surface p-6 space-y-4">
        <h2 className="text-h5 font-medium">出差基本資訊</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <FieldLabel htmlFor="trip-number">出差單號</FieldLabel>
            <Input
              id="trip-number"
              value={tripNumber}
              onChange={(e) => setTripNumber(e.target.value)}
              placeholder="TR-2026-001"
            />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="country">國家</FieldLabel>
            <Select
              id="country"
              options={selectOptions}
              value={countryCode}
              onChange={(val) => setCountryCode(val)}
              placeholder="選擇國家"
            />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="start-date">開始日期</FieldLabel>
            <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="end-date">結束日期</FieldLabel>
            <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
      </div>

      {country && (
        <div className="rounded-lg border border-divider bg-surface p-6">
          <h2 className="text-h5 font-medium mb-2">費率說明</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-body">
            <div className="rounded-lg border border-divider bg-surface p-3">
              <div className="text-caption text-fg-secondary">全天日費</div>
              <div className="text-h4 mt-1">€{country.full_day_rate}</div>
            </div>
            <div className="rounded-lg border border-divider bg-surface p-3">
              <div className="text-caption text-fg-secondary">扣早餐</div>
              <div className="text-h4 mt-1">€{country.breakfast_deduction}</div>
            </div>
            <div className="rounded-lg border border-divider bg-surface p-3">
              <div className="text-caption text-fg-secondary">扣午餐</div>
              <div className="text-h4 mt-1">€{country.lunch_deduction}</div>
            </div>
            <div className="rounded-lg border border-divider bg-surface p-3">
              <div className="text-caption text-fg-secondary">扣晚餐</div>
              <div className="text-h4 mt-1">€{country.dinner_deduction}</div>
            </div>
          </div>
        </div>
      )}

      {expenses.length > 0 && (
        <div className="rounded-lg border border-divider bg-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h5 font-medium">每日費用明細</h2>
            <div className="text-h4 font-medium">總計: €{totalAmount.toFixed(2)}</div>
          </div>
          <ScrollArea className="h-[400px]">
            <table className="w-full text-body">
              <thead className="text-caption text-fg-secondary border-b border-divider">
                <tr>
                  <th className="text-left py-2 px-3">日期</th>
                  <th className="text-left py-2 px-3">日費</th>
                  <th className="text-center py-2 px-3">早餐</th>
                  <th className="text-center py-2 px-3">午餐</th>
                  <th className="text-center py-2 px-3">晚餐</th>
                  <th className="text-right py-2 px-3">計算金額</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={e.expense_date} className="border-b border-divider">
                    <td className="py-3 px-3">{e.expense_date}</td>
                    <td className="py-3 px-3">€{e.daily_rate.toFixed(2)}</td>
                    <td className="py-3 px-3 text-center">
                      <Checkbox
                        id={`bf-${i}`}
                        checked={e.breakfast}
                        onChange={() => toggleMeal(i, 'breakfast')}
                        aria-label="早餐"
                      />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Checkbox
                        id={`lc-${i}`}
                        checked={e.lunch}
                        onChange={() => toggleMeal(i, 'lunch')}
                        aria-label="午餐"
                      />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Checkbox
                        id={`dn-${i}`}
                        checked={e.dinner}
                        onChange={() => toggleMeal(i, 'dinner')}
                        aria-label="晚餐"
                      />
                    </td>
                    <td className="py-3 px-3 text-right font-medium">€{e.calculated_amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
          <div className="flex items-center justify-end gap-3 mt-4">
            <Button variant="tertiary" onClick={handleReset} startIcon={Trash2}>
              重置
            </Button>
            <Button variant="tertiary" onClick={handleExport} startIcon={FileDown}>
              匯出 CSV
            </Button>
            <Button variant="primary" onClick={handleSave} startIcon={Save} loading={loading}>
              儲存
            </Button>
          </div>
        </div>
      )}

      {savedTrip && (
        <div className="rounded-lg border border-divider bg-surface p-6">
          <h2 className="text-h5 font-medium mb-2">儲存結果</h2>
          <p className="text-body text-fg-secondary">
            單號 <span className="font-medium text-fg">{savedTrip.trip_number}</span> 已儲存，共 {expenses.length} 天，總計 €{totalAmount.toFixed(2)}
          </p>
        </div>
      )}
    </div>
  )
}

function HistoryPage() {
  const [trips, setTrips] = useState<Trip[]>(loadTrips)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [expenses, setExpenses] = useState<TripExpense[]>([])

  const loadTripDetails = (trip: Trip) => {
    setSelectedTrip(trip)
    const allExpenses = loadExpenses()
    setExpenses(allExpenses.filter((e) => e.trip_id === trip.id).sort((a, b) => a.expense_date.localeCompare(b.expense_date)))
  }

  const handleDelete = (trip: Trip) => {
    const allTrips = loadTrips().filter((t) => t.id !== trip.id)
    const allExpenses = loadExpenses().filter((e) => e.trip_id !== trip.id)
    saveTrips(allTrips)
    saveExpenses(allExpenses)
    setTrips(allTrips)
    if (selectedTrip?.id === trip.id) {
      setSelectedTrip(null)
      setExpenses([])
    }
  }

  const total = expenses.reduce((s, e) => s + e.calculated_amount, 0)

  return (
    <div className="px-[var(--layout-space-loose)] py-[var(--layout-space-tight)] space-y-6 max-w-5xl">
      <h2 className="text-h5 font-medium">歷史紀錄</h2>

      {trips.length === 0 ? (
        <Empty
          icon={Plane}
          title="尚無出差紀錄"
          description="使用計算機建立第一筆出差費用"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="rounded-lg border border-divider bg-surface p-4 cursor-pointer hover:bg-neutral-hover"
                onClick={() => loadTripDetails(trip)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-body-lg font-medium">{trip.trip_number}</div>
                    <div className="text-caption text-fg-secondary">
                      {trip.country_name} · {trip.start_date} ~ {trip.end_date}
                    </div>
                  </div>
                  <Button
                    variant="text"
                    size="sm"
                    startIcon={Trash2}
                    onClick={(e) => { e.stopPropagation(); handleDelete(trip) }}
                    aria-label="刪除"
                  />
                </div>
              </div>
            ))}
          </div>

          {selectedTrip && (
            <div className="rounded-lg border border-divider bg-surface p-6">
              <h3 className="text-h5 font-medium mb-4">{selectedTrip.trip_number} 明細</h3>
              <div className="text-caption text-fg-secondary mb-4">
                {selectedTrip.country_name} · {selectedTrip.start_date} ~ {selectedTrip.end_date}
              </div>
              <ScrollArea className="h-[300px]">
                <table className="w-full text-body">
                  <thead className="text-caption text-fg-secondary border-b border-divider">
                    <tr>
                      <th className="text-left py-2 px-3">日期</th>
                      <th className="text-center py-2 px-3">早餐</th>
                      <th className="text-center py-2 px-3">午餐</th>
                      <th className="text-center py-2 px-3">晚餐</th>
                      <th className="text-right py-2 px-3">金額</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((e) => (
                      <tr key={e.id} className="border-b border-divider">
                        <td className="py-3 px-3">{e.expense_date}</td>
                        <td className="py-3 px-3 text-center">{e.breakfast ? '✓' : '—'}</td>
                        <td className="py-3 px-3 text-center">{e.lunch ? '✓' : '—'}</td>
                        <td className="py-3 px-3 text-center">{e.dinner ? '✓' : '—'}</td>
                        <td className="py-3 px-3 text-right">€{e.calculated_amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollArea>
              <div className="mt-4 pt-4 border-t border-divider text-right text-h4 font-medium">
                總計: €{total.toFixed(2)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SettingsPage() {
  const [rates, setRates] = useState<CountryRate[]>(loadRates)
  const [editing, setEditing] = useState<CountryRate | null>(null)
  const [form, setForm] = useState<Partial<CountryRate>>({})

  const handleEdit = (rate: CountryRate) => {
    setEditing(rate)
    setForm({ ...rate })
  }

  const handleSave = () => {
    if (!form.country_code || !form.country_name) return
    const next: CountryRate = {
      country_code: form.country_code,
      country_name: form.country_name,
      full_day_rate: Number(form.full_day_rate) || 0,
      breakfast_deduction: Number(form.breakfast_deduction) || 0,
      lunch_deduction: Number(form.lunch_deduction) || 0,
      dinner_deduction: Number(form.dinner_deduction) || 0,
    }
    const all = rates.filter((r) => r.country_code !== next.country_code)
    all.push(next)
    all.sort((a, b) => a.country_name.localeCompare(b.country_name))
    setRates(all)
    saveRates(all)
    setEditing(null)
  }

  const handleAdd = () => {
    setEditing({ country_code: '', country_name: '', full_day_rate: 0, breakfast_deduction: 0, lunch_deduction: 0, dinner_deduction: 0 })
    setForm({ country_code: '', country_name: '', full_day_rate: 0, breakfast_deduction: 0, lunch_deduction: 0, dinner_deduction: 0 })
  }

  const handleReset = () => {
    setRates(DEFAULT_RATES)
    saveRates(DEFAULT_RATES)
  }

  return (
    <div className="px-[var(--layout-space-loose)] py-[var(--layout-space-tight)] space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <h2 className="text-h5 font-medium">國家日費設定</h2>
        <div className="flex items-center gap-2">
          <Button variant="text" size="sm" onClick={handleReset}>
            重設預設
          </Button>
          <Button variant="primary" size="sm" onClick={handleAdd} startIcon={Utensils}>
            新增國家
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-divider bg-surface p-6">
        <table className="w-full text-body">
          <thead className="text-caption text-fg-secondary border-b border-divider">
            <tr>
              <th className="text-left py-2 px-3">國家</th>
              <th className="text-left py-2 px-3">全天日費</th>
              <th className="text-left py-2 px-3">扣早餐</th>
              <th className="text-left py-2 px-3">扣午餐</th>
              <th className="text-left py-2 px-3">扣晚餐</th>
              <th className="text-right py-2 px-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((rate) => (
              <tr key={rate.country_code} className="border-b border-divider">
                <td className="py-3 px-3">
                  <div className="font-medium">{rate.country_name}</div>
                  <div className="text-caption text-fg-secondary">{rate.country_code}</div>
                </td>
                <td className="py-3 px-3">€{rate.full_day_rate.toFixed(2)}</td>
                <td className="py-3 px-3">€{rate.breakfast_deduction.toFixed(2)}</td>
                <td className="py-3 px-3">€{rate.lunch_deduction.toFixed(2)}</td>
                <td className="py-3 px-3">€{rate.dinner_deduction.toFixed(2)}</td>
                <td className="py-3 px-3 text-right">
                  <Button variant="text" size="sm" onClick={() => handleEdit(rate)}>
                    編輯
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Dialog open onOpenChange={() => setEditing(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing.country_code ? '編輯' : '新增'}國家費率</DialogTitle>
            </DialogHeader>
            <DialogBody className="space-y-3">
              <div className="space-y-1">
                <FieldLabel>國家代碼</FieldLabel>
                <Input
                  value={form.country_code ?? ''}
                  onChange={(e) => setForm({ ...form, country_code: e.target.value.toUpperCase() })}
                  disabled={!!editing.country_code}
                />
              </div>
              <div className="space-y-1">
                <FieldLabel>國家名稱</FieldLabel>
                <Input value={form.country_name ?? ''} onChange={(e) => setForm({ ...form, country_name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <FieldLabel>全天日費 (€)</FieldLabel>
                <Input type="number" step="0.01" value={form.full_day_rate ?? ''} onChange={(e) => setForm({ ...form, full_day_rate: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <FieldLabel>扣早餐 (€)</FieldLabel>
                <Input type="number" step="0.01" value={form.breakfast_deduction ?? ''} onChange={(e) => setForm({ ...form, breakfast_deduction: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <FieldLabel>扣午餐 (€)</FieldLabel>
                <Input type="number" step="0.01" value={form.lunch_deduction ?? ''} onChange={(e) => setForm({ ...form, lunch_deduction: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <FieldLabel>扣晚餐 (€)</FieldLabel>
                <Input type="number" step="0.01" value={form.dinner_deduction ?? ''} onChange={(e) => setForm({ ...form, dinner_deduction: Number(e.target.value) })} />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="tertiary" onClick={() => setEditing(null)}>取消</Button>
              <Button variant="primary" onClick={handleSave}>儲存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default function App() {
  const [activeId, setActiveId] = useState<string>('calculator')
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
