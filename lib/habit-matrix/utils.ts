export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function firstDow(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function isToday(year: number, month: number, day: number): boolean {
  const t = new Date();
  return t.getFullYear() === year && t.getMonth() === month && t.getDate() === day;
}

export function todayDay(): number {
  return new Date().getDate();
}

export function buildWeeks(year: number, month: number): (number | null)[][] {
  const total = daysInMonth(year, month);
  const fdow = firstDow(year, month);
  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = new Array(fdow).fill(null);

  for (let d = 1; d <= total; d++) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

export function genId(): string {
  return "h" + Date.now() + Math.floor(Math.random() * 1000);
}

export function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
