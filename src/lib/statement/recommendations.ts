import { catOf } from "../categories";
import { daysBetween } from "./dates";
import { summarize, type Summary } from "./summary";
import type { EffTxn, Meta } from "./types";

export type Rec = {
  key: string;
  title: string;
  explanation: string;
  evidence: string[];
  range: string;
  currentSpend: number;
  action: string;
  savings?: { minor: number; assumption: string };
  confidence: "high" | "medium" | "low";
  priority: "high" | "medium" | "low";
};

const fmt = (m: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(m / 100);

const short = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Explainable, evidence-based suggestions. Savings are labelled estimates with their assumption — never promises.
 * Returns [] when there is too little data, instead of inventing conclusions.
 */
export function recommendations(txns: EffTxn[], meta: Meta, prev?: { summary: Summary; days: number } | null): Rec[] {
  if (txns.length < 10) return [];
  const range = `${short(meta.start)} – ${short(meta.end)}`;
  const days = daysBetween(meta.start, meta.end) + 1;
  const s = summarize(txns, days);
  const recs: Rec[] = [];
  const debits = txns.filter((t) => t.debit);
  const of = (cat: string) => debits.filter((t) => t.category === cat);
  const sum = (l: EffTxn[]) => l.reduce((a, t) => a + t.debit, 0);
  const line = (t: EffTxn) => `${t.merchantN} ${fmt(t.debit)} · ${short(t.date)}`;

  const subs = of("subs");
  if (subs.length) recs.push({ key: "subs", title: "Review your subscriptions", explanation: "Recurring subscription charges add up quietly. Check whether you still use each one.", evidence: subs.slice(0, 6).map(line), range, currentSpend: sum(subs), action: "Cancel or downgrade any you no longer use.", savings: { minor: sum(subs), assumption: "Upper bound if you cancel every listed subscription; the real saving depends on which you keep." }, confidence: "medium", priority: "medium" });

  const fees = of("fees");
  if (fees.length) recs.push({ key: "fees", title: "Bank fees and charges", explanation: "These charges appeared on your statement and some may be avoidable.", evidence: [...new Set(fees.map((t) => t.raw))].slice(0, 5).map((r) => `${r} × ${fees.filter((t) => t.raw === r).length} = ${fmt(sum(fees.filter((t) => t.raw === r)))}`), range, currentSpend: sum(fees), action: "Ask your bank to waive late fees and switch off paid SMS alerts if you don't need them.", savings: { minor: sum(fees), assumption: "Only if the bank waives these or you avoid them next period." }, confidence: "high", priority: sum(fees) >= 50000 ? "high" : "medium" });

  const dups = txns.filter((t) => t.dupOf);
  if (dups.length) recs.push({ key: "dups", title: "Possible duplicate debits", explanation: "Two debits share the same date, amount and merchant. This can be legitimate, so please verify.", evidence: dups.map((t) => `${line(t)} (matches an earlier charge)`), range, currentSpend: sum(dups), action: "Check with the merchant or your bank; dispute only if it was charged twice.", savings: { minor: sum(dups), assumption: "Only if confirmed as a duplicate and refunded." }, confidence: "medium", priority: "high" });

  const food = of("food");
  if (sum(food) > 0 && sum(food) / Math.max(1, s.debits) >= 0.25) recs.push({ key: "food", title: "Food is a large share of spending", explanation: `Food and groceries are ${Math.round((sum(food) / s.debits) * 100)}% of everything you spent in this period.`, evidence: [`${food.length} food transactions totalling ${fmt(sum(food))}`], range, currentSpend: sum(food), action: "Consider a monthly limit for food delivery and dining out.", savings: { minor: Math.round(sum(food) * 0.15), assumption: "Illustrative: a 15% reduction. Pick your own target; this is not a promise." }, confidence: "low", priority: "medium" });

  const small = debits.filter((t) => t.debit < 10000);
  const smallGroups = [...new Set(small.map((t) => t.merchantN))].map((m) => small.filter((t) => t.merchantN === m)).filter((g) => g.length >= 3);
  for (const g of smallGroups) recs.push({ key: `small-${g[0].merchantN}`, title: `Repeated small charges: ${g[0].merchantN}`, explanation: "Small charges seem harmless but their total can be notable.", evidence: [`${g.length} charges of about ${fmt(g[0].debit)}`], range, currentSpend: sum(g), action: "See whether these can be switched off.", savings: { minor: sum(g), assumption: "Upper bound if every one is avoided." }, confidence: "medium", priority: "low" });

  const pDays = prev ? prev.days : 0;
  if (prev && Math.abs(pDays - days) <= Math.max(3, days * 0.2)) {
    const before = new Map(prev.summary.byCategory);
    for (const [cat, cur] of s.byCategory) {
      const was = before.get(cat) ?? 0;
      if (was > 0 && cur > was * 1.2 && cur - was >= 50000) recs.push({ key: `growth-${cat}`, title: `${catOf(cat).name} spending rose`, explanation: "Compared with your previous statement of similar length.", evidence: [`${fmt(was)} → ${fmt(cur)} (+${Math.round(((cur - was) / was) * 100)}%)`], range, currentSpend: cur, action: "Look at what changed and decide whether it's intentional.", confidence: "medium", priority: "medium" });
    }
  }
  const order = { high: 0, medium: 1, low: 2 };
  return recs.sort((a, b) => order[a.priority] - order[b.priority]);
}
