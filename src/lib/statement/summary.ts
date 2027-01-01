import type { EffTxn } from "./types";

export type Summary = { credits: number; debits: number; net: number; count: number; avgDaily: number; byCategory: [string, number][] };

export function summarize(txns: EffTxn[], days: number): Summary {
  const credits = txns.reduce((s, t) => s + t.credit, 0);
  const debits = txns.reduce((s, t) => s + t.debit, 0);
  const m = new Map<string, number>();
  for (const t of txns) if (t.debit) m.set(t.category, (m.get(t.category) ?? 0) + t.debit);
  return { credits, debits, net: credits - debits, count: txns.length, avgDaily: days > 0 ? Math.round(debits / days) : 0, byCategory: [...m.entries()].sort((a, b) => b[1] - a[1]) };
}
