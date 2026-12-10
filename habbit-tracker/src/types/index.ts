export type HabitStatus = "done" | "missed" | null;

export interface Habit {
  id: string;
  name: string;
  createdAt: number; // epoch ms
}

export interface HabitLog {
  habitId: string;
  date: string; // YYYY-MM-DD
  status: HabitStatus;
  screenTime: number; // minutes, 0 = not set
}

export type TradeType = "call" | "put";
export type TradeResult = "sl_hit" | "tp_hit" | "manual" | "breakeven" | "";

export interface Trade {
  id: string;
  dateTime: number; // epoch ms
  type: TradeType;
  price: number;
  qty: number;
  slPts: number; // stop-loss distance in points
  tpPts: number; // target distance in points
  brokerage: number; // fixed charge per trade
  result: TradeResult;
  notes?: string;
}

/** UI state for the month view. */
export interface MonthState {
  year: number;
  month: number; // 0-based
}
