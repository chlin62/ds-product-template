import { useState, useEffect, useCallback } from 'react'
import { Button, Input, Select, Checkbox, Alert, FieldLabel, ScrollArea } from '@qijenchen/design-system'
import { Save, Trash2, FileDown } from 'lucide-react'
import type { CountryRate, Trip, TripExpense } from './types'
import { loadRates, saveTrips, saveExpenses, loadTrips, loadExpenses, generateId } from './data'

export default function CalculatorPage() {
  const [tripNumber, setTripNumber] = useState('')
  const [countryCode, setCountryCode] = useState('DE')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [countries] = useState(loadRates)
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

  useEffect(() => { generateDays() }, [generateDays])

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
    const expenseRows = expenses.map((e) => ({ ...e, trip_id: tripId }))
    saveTrips([trip, ...loadTrips()])
    saveExpenses([...expenseRows, ...loadExpenses()])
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
      ...expenses.map((e) => `${e.expense_date},${e.daily_rate},${e.breakfast ? 'Y' : 'N'},${e.lunch ? 'Y' : 'N'},${e.dinner ? 'Y' : 'N'},${e.calculated_amount.toFixed(2)}`),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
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
            <Input id="trip-number" value={tripNumber} onChange={(e) => setTripNumber(e.target.value)} placeholder="TR-2026-001" />
          </div>
          <div className="space-y-1">
            <FieldLabel htmlFor="country">國家</FieldLabel>
            <Select id="country" options={selectOptions} value={countryCode} onChange={(val) => setCountryCode(val)} placeholder="選擇國家" />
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
                <tr><th className="text-left py-2 px-3">日期</th><th className="text-left py-2 px-3">日費</th><th className="text-center py-2 px-3">早餐</th><th className="text-center py-2 px-3">午餐</th><th className="text-center py-2 px-3">晚餐</th><th className="text-right py-2 px-3">計算金額</th></tr>
              </thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={e.expense_date} className="border-b border-divider">
                    <td className="py-3 px-3">{e.expense_date}</td>
                    <td className="py-3 px-3">€{e.daily_rate.toFixed(2)}</td>
                    <td className="py-3 px-3 text-center"><Checkbox id={`bf-${i}`} checked={e.breakfast} onChange={() => toggleMeal(i, 'breakfast')} aria-label="早餐" /></td>
                    <td className="py-3 px-3 text-center"><Checkbox id={`lc-${i}`} checked={e.lunch} onChange={() => toggleMeal(i, 'lunch')} aria-label="午餐" /></td>
                    <td className="py-3 px-3 text-center"><Checkbox id={`dn-${i}`} checked={e.dinner} onChange={() => toggleMeal(i, 'dinner')} aria-label="晚餐" /></td>
                    <td className="py-3 px-3 text-right font-medium">€{e.calculated_amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
          <div className="flex items-center justify-end gap-3 mt-4">
            <Button variant="tertiary" onClick={handleReset} startIcon={Trash2}>重置</Button>
            <Button variant="tertiary" onClick={handleExport} startIcon={FileDown}>匯出 CSV</Button>
            <Button variant="primary" onClick={handleSave} startIcon={Save} loading={loading}>儲存</Button>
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
