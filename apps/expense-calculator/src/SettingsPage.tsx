import { useState } from 'react'
import { Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, FieldLabel } from '@qijenchen/design-system'
import { Utensils } from 'lucide-react'
import type { CountryRate } from './types'
import { loadRates, saveRates, DEFAULT_RATES } from './data'

export default function SettingsPage() {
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
          <Button variant="text" size="sm" onClick={handleReset}>重設預設</Button>
          <Button variant="primary" size="sm" onClick={handleAdd} startIcon={Utensils}>新增國家</Button>
        </div>
      </div>
      <div className="rounded-lg border border-divider bg-surface p-6">
        <table className="w-full text-body">
          <thead className="text-caption text-fg-secondary border-b border-divider">
            <tr><th className="text-left py-2 px-3">國家</th><th className="text-left py-2 px-3">全天日費</th><th className="text-left py-2 px-3">扣早餐</th><th className="text-left py-2 px-3">扣午餐</th><th className="text-left py-2 px-3">扣晚餐</th><th className="text-right py-2 px-3">操作</th></tr>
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
                <td className="py-3 px-3 text-right"><Button variant="text" size="sm" onClick={() => handleEdit(rate)}>編輯</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <Dialog open onOpenChange={() => setEditing(null)}>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing.country_code ? '編輯' : '新增'}國家費率</DialogTitle></DialogHeader>
            <DialogBody className="space-y-3">
              <div className="space-y-1"><FieldLabel>國家代碼</FieldLabel><Input value={form.country_code ?? ''} onChange={(e) => setForm({ ...form, country_code: e.target.value.toUpperCase() })} disabled={!!editing.country_code} /></div>
              <div className="space-y-1"><FieldLabel>國家名稱</FieldLabel><Input value={form.country_name ?? ''} onChange={(e) => setForm({ ...form, country_name: e.target.value })} /></div>
              <div className="space-y-1"><FieldLabel>全天日費 (€)</FieldLabel><Input type="number" step="0.01" value={form.full_day_rate ?? ''} onChange={(e) => setForm({ ...form, full_day_rate: Number(e.target.value) })} /></div>
              <div className="space-y-1"><FieldLabel>扣早餐 (€)</FieldLabel><Input type="number" step="0.01" value={form.breakfast_deduction ?? ''} onChange={(e) => setForm({ ...form, breakfast_deduction: Number(e.target.value) })} /></div>
              <div className="space-y-1"><FieldLabel>扣午餐 (€)</FieldLabel><Input type="number" step="0.01" value={form.lunch_deduction ?? ''} onChange={(e) => setForm({ ...form, lunch_deduction: Number(e.target.value) })} /></div>
              <div className="space-y-1"><FieldLabel>扣晚餐 (€)</FieldLabel><Input type="number" step="0.01" value={form.dinner_deduction ?? ''} onChange={(e) => setForm({ ...form, dinner_deduction: Number(e.target.value) })} /></div>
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
