import { DEFAULT_HABITS } from "./constants";
import type { CheckData, Habit } from "./types";

const HABITS_KEY = "hm_habits_v2";

export function storageKey(year: number, month: number): string {
  return `hm_data_${year}_${month}`;
}

export function loadHabits(): Habit[] {
  if (typeof window === "undefined") return DEFAULT_HABITS.map((h) => ({ ...h }));
  const raw = localStorage.getItem(HABITS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as Habit[];
    } catch {
      return DEFAULT_HABITS.map((h) => ({ ...h }));
    }
  }
  return DEFAULT_HABITS.map((h) => ({ ...h }));
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export function loadCheckData(year: number, month: number): CheckData {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(storageKey(year, month));
  if (raw) {
    try {
      return JSON.parse(raw) as CheckData;
    } catch {
      return {};
    }
  }
  return {};
}

export function saveCheckData(year: number, month: number, data: CheckData): void {
  localStorage.setItem(storageKey(year, month), JSON.stringify(data));
}

export function getCheck(data: CheckData, day: number, habitId: string): boolean {
  return !!data[`${day}_${habitId}`];
}

export function setCheck(
  data: CheckData,
  day: number,
  habitId: string,
  value: boolean
): CheckData {
  const key = `${day}_${habitId}`;
  const next = { ...data };
  if (value) next[key] = true;
  else delete next[key];
  return next;
}
