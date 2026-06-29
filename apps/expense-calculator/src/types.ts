export interface CountryRate {
  country_code: string
  country_name: string
  full_day_rate: number
  breakfast_deduction: number
  lunch_deduction: number
  dinner_deduction: number
}

export interface Trip {
  id: string
  trip_number: string
  country_code: string
  country_name: string
  start_date: string
  end_date: string
  created_at: string
}

export interface TripExpense {
  id: string
  trip_id: string
  expense_date: string
  breakfast: boolean
  lunch: boolean
  dinner: boolean
  daily_rate: number
  calculated_amount: number
}
