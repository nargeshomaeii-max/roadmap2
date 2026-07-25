const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFa(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[+d]);
}

export function toEn(value: string): string {
  return value.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

const faFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric', month: 'long', day: 'numeric',
});
const faMonthDay = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', day: 'numeric' });
const faMonthFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' });
const faYearFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' });

export function formatJalali(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return faFormatter.format(d);
}

export function formatJalaliMonthDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return faMonthDay.format(d);
}

export function jalaliMonthLabel(year: number, monthIndex: number): string {
  // monthIndex 0-11 (Gregorian). Format a representative date.
  const d = new Date(year, monthIndex, 15);
  return faMonthFmt.format(d);
}

export function jalaliYearLabel(year: number): string {
  const d = new Date(year, 5, 15);
  return faYearFmt.format(d);
}

/** Convert a Gregorian date to Jalali year/month/day parts. */
export function toJalaliParts(iso: string): { jy: number; jm: number; jd: number } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { jy: 0, jm: 0, jd: 0 };
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { jy: get('year'), jm: get('month'), jd: get('day') };
}

/** Convert Jalali (Persian) year/month/day to a Gregorian ISO date string. */
export function fromJalali(jy: number, jm: number, jd: number): string {
  // Intl can convert by formatting a constructed date; we use a reverse trick:
  // build via the calendar's epoch by formatting a range and solving is complex,
  // so use a known algorithm (Tokei-ye jalali conversion via Date math).
  // Simpler robust approach: iterate Gregorian days until Intl Persian parts match.
  const target = { jy, jm, jd };
  const start = new Date(Date.UTC(jy - 622, 2, 21)); // ~Persian new year guess
  for (let i = 0; i < 400; i++) {
    const probe = new Date(start.getTime() + i * 86_400_000);
    const parts = toJalaliParts(probe.toISOString());
    if (parts.jy === target.jy && parts.jm === target.jm && parts.jd === target.jd) {
      return probe.toISOString().slice(0, 10);
    }
  }
  // fallback: nearest
  return start.toISOString().slice(0, 10);
}

export const FA_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
export const FA_WEEKDAYS_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

/** Grid of weeks for a Jalali month. Returns {iso, jy, jm, jd, inMonth, isToday}. */
export interface JalaliDayCell { iso: string; jy: number; jm: number; jd: number; inMonth: boolean; isToday: boolean; }
export function jalaliMonthGrid(year: number, month: number): JalaliDayCell[][] {
  // Find first day of the Jalali month in Gregorian.
  const firstIso = fromJalali(year, month, 1);
  // Determine weekday: JS getDay() is 0=Sun..6=Sat; Persian week starts Saturday.
  const firstDow = new Date(firstIso).getDay();
  const offset = (firstDow + 1) % 7; // Sat -> 0
  const start = new Date(firstIso);
  start.setDate(start.getDate() - offset);

  const todayIso = new Date().toISOString().slice(0, 10);
  const weeks: JalaliDayCell[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < 6; w++) {
    const row: JalaliDayCell[] = [];
    for (let d = 0; d < 7; d++) {
      const iso = cursor.toISOString().slice(0, 10);
      const p = toJalaliParts(iso);
      row.push({ iso, jy: p.jy, jm: p.jm, jd: p.jd, inMonth: p.jm === month, isToday: iso === todayIso });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(row);
  }
  return weeks;
}

/** Days in a Jalali month. */
export function jalaliMonthLength(year: number, month: number): number {
  // Month 12 length depends on leap year (29 or 30). Months 1-6 = 31, 7-11 = 30.
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  // Esfand: 30 in leap, 29 otherwise. Use Intl: find last day.
  const d29 = fromJalali(year, 12, 29);
  const d30 = fromJalali(year, 12, 30);
  return d29 === d30 ? 29 : 30;
}

export function daysBetween(start: string, end: string): number {
  return Math.max(1, Math.round((+new Date(end) - +new Date(start)) / 86_400_000));
}

export function isOverdue(end: string, status?: string): boolean {
  if (status === 'completed') return false;
  return new Date(end).getTime() < Date.now();
}

export function isToday(iso: string): boolean {
  const d = new Date(iso); const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
