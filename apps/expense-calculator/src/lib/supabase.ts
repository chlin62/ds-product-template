import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(url, key)

export type Trip = {
  id: string
  trip_number: string
  country_code: string
  country_name: string
  start_date: string
  end_date: string
  created_at: string
}

export type TripExpense = {
  id: string
  trip_id: string
  expense_date: string
  breakfast: boolean
  lunch: boolean
  dinner: boolean
  daily_rate: number
  calculated_amount: number
  created_at: string
}

export type CountryRate = {
  country_code: string
  country_name: string
  full_day_rate: number
  breakfast_deduction: number
  lunch_deduction: number
  dinner_deduction: number
}
