import type { CheckData, Habit } from "./types";
import { getCheck } from "./storage";
import { daysInMonth, isToday, todayDay } from "./utils";

export interface AnalyticsResult {
  totalCB: number;
  done: number;
  remaining: number;
  pct: number;
  pctDecimal: number;
  goalDays: number;
  ringColor: string;
  ringOffset: number;
  avgRate: number;
  bestStreak: number;
  curStreak: number;
  habitProgress: { habit: Habit; done: number; pct: number; goal: number }[];
  dailyStats: { day: number; done: number; left: number; pct: number; isToday: boolean }[];
  chartLabels: number[];
  chartData: number[];
  chartPct: number[];
}

export function computeAnalytics(
  habits: Habit[],
  checkData: CheckData,
  year: number,
  month: number
): AnalyticsResult {
  const total = daysInMonth(year, month);
  const hn = habits.length;
  const totalCB = total * hn;
  let done = 0;

  for (let d = 1; d <= total; d++) {
    habits.forEach((h) => {
      if (getCheck(checkData, d, h.id)) done++;
    });
  }

  const remaining = totalCB - done;
  const pctDecimal = totalCB > 0 ? (done / totalCB) * 100 : 0;
  const pct = Math.round(pctDecimal);
  const ringColor = pct > 70 ? "#22d3a5" : pct > 40 ? "#4f8aff" : "#f7c948";
  const circumference = 226.19;
  const ringOffset = circumference - (pct / 100) * circumference;

  const td0 = todayDay();
  const daysElapsed =
    year === new Date().getFullYear() && month === new Date().getMonth()
      ? Math.min(td0, total)
      : total;

  let dailySum = 0;
  for (let d = 1; d <= daysElapsed; d++) {
    let dc = 0;
    habits.forEach((h) => {
      if (getCheck(checkData, d, h.id)) dc++;
    });
    dailySum += hn > 0 ? dc / hn : 0;
  }
  const avgRate =
    daysElapsed > 0 && hn > 0 ? Math.round((dailySum / daysElapsed) * 100) : 0;

  let best = 0;
  let cur = 0;
  let streak = 0;
  const nowDay =
    year === new Date().getFullYear() && month === new Date().getMonth()
      ? todayDay()
      : total;

  for (let d = 1; d <= total; d++) {
    let dc = 0;
    habits.forEach((h) => {
      if (getCheck(checkData, d, h.id)) dc++;
    });
    const full = hn > 0 && dc === hn;
    if (full) {
      streak++;
      best = Math.max(best, streak);
      if (d <= nowDay) cur = streak;
    } else {
      if (d <= nowDay) cur = 0;
      streak = 0;
    }
  }

  const habitProgress = habits.map((h) => {
    let hd = 0;
    for (let d = 1; d <= total; d++) if (getCheck(checkData, d, h.id)) hd++;
    return {
      habit: h,
      done: hd,
      goal: total,
      pct: total > 0 ? Math.round((hd / total) * 100) : 0,
    };
  });

  const dailyStats = [];
  for (let d = 1; d <= total; d++) {
    let dc = 0;
    habits.forEach((h) => {
      if (getCheck(checkData, d, h.id)) dc++;
    });
    dailyStats.push({
      day: d,
      done: dc,
      left: hn - dc,
      pct: hn > 0 ? Math.round((dc / hn) * 100) : 0,
      isToday: isToday(year, month, d),
    });
  }

  const chartLabels: number[] = [];
  const chartData: number[] = [];
  const chartPct: number[] = [];
  for (let d = 1; d <= total; d++) {
    chartLabels.push(d);
    let dc = 0;
    habits.forEach((h) => {
      if (getCheck(checkData, d, h.id)) dc++;
    });
    chartData.push(dc);
    chartPct.push(hn > 0 ? Math.round((dc / hn) * 100) : 0);
  }

  return {
    totalCB,
    done,
    remaining,
    pct,
    pctDecimal,
    goalDays: total,
    ringColor,
    ringOffset,
    avgRate,
    bestStreak: best,
    curStreak: cur,
    habitProgress,
    dailyStats,
    chartLabels,
    chartData,
    chartPct,
  };
}
