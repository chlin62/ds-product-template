import { useState } from 'react'
import { Button, ScrollArea } from '@qijenchen/design-system'
import { Trash2, Plane } from 'lucide-react'
import type { Trip, TripExpense } from './types'
import { loadTrips, loadExpenses, saveTrips, saveExpenses } from './data'
import { Empty } from '@qijenchen/design-system'

export default function HistoryPage() {
  const [trips, setTrips] = useState<Trip[]>(loadTrips)
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  const [expenses, setExpenses] = useState<TripExpense[]>([])

  const loadTripDetails = (trip: Trip) => {
    setSelectedTrip(trip)
    const allExpenses = loadExpenses()
    setExpenses(
      allExpenses
        .filter((e) => e.trip_id === trip.id)
        .sort((a, b) => a.expense_date.localeCompare(b.expense_date))
    )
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
        <Empty icon={Plane} title="尚無出差紀錄" description="使用計算機建立第一筆出差費用" />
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
                    <div className="text-caption text-fg-secondary">{trip.country_name} · {trip.start_date} ~ {trip.end_date}</div>
                  </div>
                  <Button variant="text" size="sm" startIcon={Trash2} onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleDelete(trip) }} aria-label="刪除" />
                </div>
              </div>
            ))}
          </div>
          {selectedTrip && (
            <div className="rounded-lg border border-divider bg-surface p-6">
              <h3 className="text-h5 font-medium mb-4">{selectedTrip.trip_number} 明細</h3>
              <div className="text-caption text-fg-secondary mb-4">{selectedTrip.country_name} · {selectedTrip.start_date} ~ {selectedTrip.end_date}</div>
              <ScrollArea className="h-[300px]">
                <table className="w-full text-body">
                  <thead className="text-caption text-fg-secondary border-b border-divider">
                    <tr><th className="text-left py-2 px-3">日期</th><th className="text-center py-2 px-3">早餐</th><th className="text-center py-2 px-3">午餐</th><th className="text-center py-2 px-3">晚餐</th><th className="text-right py-2 px-3">金額</th></tr>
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
              <div className="mt-4 pt-4 border-t border-divider text-right text-h4 font-medium">總計: €{total.toFixed(2)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
