/*
# Create expense calculator tables

1. New Tables
- `trips`: stores business trip information
  - `id` (uuid, primary key)
  - `trip_number` (text, not null) — 出差單號
  - `country_code` (text, not null) — 國家代碼 (e.g., 'DE')
  - `country_name` (text, not null) — 國家名稱
  - `start_date` (date, not null) — 出差開始日期
  - `end_date` (date, not null) — 出差結束日期
  - `created_at` (timestamptz)

- `trip_expenses`: stores daily per-diem records
  - `id` (uuid, primary key)
  - `trip_id` (uuid, references trips.id, not null)
  - `expense_date` (date, not null) — 費用日期
  - `breakfast` (boolean, default false) — 是否含早餐
  - `lunch` (boolean, default false) — 是否含午餐
  - `dinner` (boolean, default false) — 是否含晚餐
  - `daily_rate` (numeric, not null) — 當日適用日費率
  - `calculated_amount` (numeric, not null) — 計算後金額
  - `created_at` (timestamptz)

2. Country rates reference table (static data)
- `country_rates`: per-diem rates per country
  - `country_code` (text, primary key)
  - `country_name` (text, not null)
  - `full_day_rate` (numeric, not null) — 全天日費
  - `breakfast_deduction` (numeric, not null) — 扣早餐
  - `lunch_deduction` (numeric, not null) — 扣午餐
  - `dinner_deduction` (numeric, not null) — 扣晚餐

3. Security
- Enable RLS on all tables.
- Single-tenant app: allow anon + authenticated CRUD.
*/

CREATE TABLE IF NOT EXISTS trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_number text NOT NULL,
  country_code text NOT NULL DEFAULT 'DE',
  country_name text NOT NULL DEFAULT 'Germany',
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trip_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  expense_date date NOT NULL,
  breakfast boolean NOT NULL DEFAULT false,
  lunch boolean NOT NULL DEFAULT false,
  dinner boolean NOT NULL DEFAULT false,
  daily_rate numeric(10,2) NOT NULL,
  calculated_amount numeric(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS country_rates (
  country_code text PRIMARY KEY,
  country_name text NOT NULL,
  full_day_rate numeric(10,2) NOT NULL,
  breakfast_deduction numeric(10,2) NOT NULL,
  lunch_deduction numeric(10,2) NOT NULL,
  dinner_deduction numeric(10,2) NOT NULL
);

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE country_rates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_trips" ON trips;
CREATE POLICY "anon_select_trips" ON trips FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_trips" ON trips;
CREATE POLICY "anon_insert_trips" ON trips FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_trips" ON trips;
CREATE POLICY "anon_update_trips" ON trips FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_trips" ON trips;
CREATE POLICY "anon_delete_trips" ON trips FOR DELETE
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_expenses" ON trip_expenses;
CREATE POLICY "anon_select_expenses" ON trip_expenses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_expenses" ON trip_expenses;
CREATE POLICY "anon_insert_expenses" ON trip_expenses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_expenses" ON trip_expenses;
CREATE POLICY "anon_update_expenses" ON trip_expenses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_expenses" ON trip_expenses;
CREATE POLICY "anon_delete_expenses" ON trip_expenses FOR DELETE
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_rates" ON country_rates;
CREATE POLICY "anon_select_rates" ON country_rates FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_rates" ON country_rates;
CREATE POLICY "anon_insert_rates" ON country_rates FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_rates" ON country_rates;
CREATE POLICY "anon_update_rates" ON country_rates FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_rates" ON country_rates;
CREATE POLICY "anon_delete_rates" ON country_rates FOR DELETE
  TO anon, authenticated USING (true);

INSERT INTO country_rates (country_code, country_name, full_day_rate, breakfast_deduction, lunch_deduction, dinner_deduction)
VALUES ('DE', 'Germany', 28.00, 5.60, 11.20, 11.20)
ON CONFLICT (country_code) DO UPDATE SET
  country_name = EXCLUDED.country_name,
  full_day_rate = EXCLUDED.full_day_rate,
  breakfast_deduction = EXCLUDED.breakfast_deduction,
  lunch_deduction = EXCLUDED.lunch_deduction,
  dinner_deduction = EXCLUDED.dinner_deduction;
