import type { CountryRate, Trip, TripExpense } from './types'

export const DEFAULT_RATES: CountryRate[] = [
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

export function loadRates(): CountryRate[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.rates)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return DEFAULT_RATES
}

export function saveRates(rates: CountryRate[]) {
  localStorage.setItem(LS_KEYS.rates, JSON.stringify(rates))
}

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.trips)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

export function saveTrips(trips: Trip[]) {
  localStorage.setItem(LS_KEYS.trips, JSON.stringify(trips))
}

export function loadExpenses(): TripExpense[] {
  try {
    const raw = localStorage.getItem(LS_KEYS.expenses)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

export function saveExpenses(expenses: TripExpense[]) {
  localStorage.setItem(LS_KEYS.expenses, JSON.stringify(expenses))
}

export function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
