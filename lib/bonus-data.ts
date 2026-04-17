// Types for bonus data from database
export interface ShiftData {
  id: string;
  shift_id: string;
  name: string;
  category: "ambient" | "chill" | "produce";
  top_bonus: number;
  low_bonus: number;
  password: string;
}

export interface WeekData {
  id: string;
  week_number: number;
  year: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface BonusData {
  week: WeekData;
  shifts: ShiftData[];
}

// Helper to format date
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Group shifts by category
export function getShiftsByCategory(shifts: ShiftData[]) {
  return {
    ambient: shifts.filter((s) => s.category === "ambient"),
    chill: shifts.filter((s) => s.category === "chill"),
    produce: shifts.filter((s) => s.category === "produce"),
  };
}

// Get shift by ID
export function getShiftById(shifts: ShiftData[], shiftId: string): ShiftData | undefined {
  return shifts.find((s) => s.shift_id === shiftId);
}

// Validate password for a shift
export function validatePassword(shifts: ShiftData[], shiftId: string, password: string): boolean {
  const shift = getShiftById(shifts, shiftId);
  return shift?.password === password;
}
