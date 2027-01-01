import { daysBetween, toMs } from "./dates";
import type { EffTxn } from "./types";

export type Recurring = { merchant: string; count: number; amount: number; every: string; confidence: "probable" };

/** Probable monthly payments: ≥2 debits to one merchant, amounts within 5% of the median, 25–35 days apart. */
export function detectRecurring(txns: EffTxn[]): Recurring[] {
  const by = new Map<string, EffTxn[]>();
  for (const t of txns) if (t.debit) by.set(t.merchantN.toLowerCase(), [...(by.get(t.merchantN.toLowerCase()) ?? []), t]);
  const out: Recurring[] = [];
  for (const list of by.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => (a.date < b.date ? -1 : 1));
    const amts = list.map((t) => t.debit).sort((a, b) => a - b);
    const med = amts[Math.floor(amts.length / 2)];
    const similar = amts.every((a) => Math.abs(a - med) <= med * 0.05);
    const gaps = list.slice(1).map((t, i) => daysBetween(list[i].date, t.date));
    if (similar && gaps.every((g) => g >= 25 && g <= 35)) out.push({ merchant: list[0].merchantN, count: list.length, amount: med, every: "monthly", confidence: "probable" });
  }
  return out.sort((a, b) => b.amount - a.amount);
}

export type Patterns = {
  /** Mon..Sun debit totals (minor units) and counts. */
  weekdays: { label: string; total: number; count: number }[];
  /** Largest debits, biggest first. */
  largest: EffTxn[];
  /** Highest-spending calendar day, if there are any debits. */
  peakDay: { date: string; total: number } | null;
  /** Cumulative net (credits − debits) at the end of each day that has activity, oldest first. */
  cashflow: { date: string; net: number }[];
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** When and how the money moved. Pure and based on the statement's printed dates (no timezone shifts). */
export function spendingPatterns(txns: EffTxn[], top = 5): Patterns {
  const weekdays = WEEKDAYS.map((label) => ({ label, total: 0, count: 0 }));
  const perDay = new Map<string, { debit: number; net: number }>();
  for (const t of txns) {
    const d = perDay.get(t.date) ?? { debit: 0, net: 0 };
    d.debit += t.debit;
    d.net += t.credit - t.debit;
    perDay.set(t.date, d);
    if (t.debit) {
      const w = weekdays[(new Date(toMs(t.date)).getUTCDay() + 6) % 7];
      w.total += t.debit;
      w.count += 1;
    }
  }
  const dates = [...perDay.keys()].sort();
  let run = 0;
  const cashflow = dates.map((date) => ({ date, net: (run += perDay.get(date)!.net) }));
  let peak: Patterns["peakDay"] = null;
  for (const date of dates) {
    const debit = perDay.get(date)!.debit;
    if (debit > (peak?.total ?? 0)) peak = { date, total: debit };
  }
  const largest = txns.filter((t) => t.debit).sort((a, b) => b.debit - a.debit || (a.date < b.date ? -1 : 1)).slice(0, top);
  return { weekdays, largest, peakDay: peak, cashflow };
}
