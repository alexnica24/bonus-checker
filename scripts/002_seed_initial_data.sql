-- Insert initial week data
INSERT INTO weeks (week_number, year, start_date, end_date, is_active)
VALUES (16, 2026, '2026-04-13', '2026-04-19', true)
ON CONFLICT (week_number, year) DO NOTHING;

-- Get the week ID and insert shifts
WITH current_week AS (
  SELECT id FROM weeks WHERE week_number = 16 AND year = 2026
)
INSERT INTO shifts (week_id, shift_id, name, category, top_bonus, low_bonus, password)
SELECT 
  current_week.id,
  v.shift_id,
  v.name,
  v.category,
  v.top_bonus,
  v.low_bonus,
  v.password
FROM current_week,
(VALUES
  ('ambient-early', 'Ambient Early', 'ambient', 45.60, 22.80, 'AE2026'),
  ('ambient-middle', 'Ambient Middle', 'ambient', 52.40, 26.20, 'AM2026'),
  ('ambient-night', 'Ambient Night', 'ambient', 58.00, 29.00, 'AN2026'),
  ('chill-early', 'Chill Early', 'chill', 48.20, 24.10, 'CE2026'),
  ('chill-middle', 'Chill Middle', 'chill', 54.80, 27.40, 'CM2026'),
  ('chill-night', 'Chill Night', 'chill', 62.00, 31.00, 'CN2026'),
  ('produce-middle', 'Produce Middle', 'produce', 50.00, 25.00, 'PM2026')
) AS v(shift_id, name, category, top_bonus, low_bonus, password)
ON CONFLICT (week_id, shift_id) DO NOTHING;
