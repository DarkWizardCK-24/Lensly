import type { Edits, EffTxn, RawTxn } from "./types";

export const effective = (txns: RawTxn[], edits: Edits): EffTxn[] => {
  const base = txns.map((t) => {
    const e = edits[t.id] ?? {};
    return { ...t, category: e.category ?? t.suggested, merchantN: e.merchant ?? t.merchant, edited: !!(e.category || e.merchant), reviewed: !!e.reviewed } as EffTxn;
  });
  const dups = detectDuplicates(base);
  return base.map((t) => ({ ...t, dupOf: dups.get(t.id) }));
};

/** Same date, amount and merchant on two or more debits → later ones are flagged (explainable, never auto-removed). */
export function detectDuplicates(txns: Pick<RawTxn, "id" | "date" | "debit" | "merchant">[] & Partial<EffTxn>[]): Map<string, string> {
  const seen = new Map<string, string>();
  const out = new Map<string, string>();
  for (const t of txns as EffTxn[]) {
    if (!t.debit) continue;
    const key = `${t.date}|${t.debit}|${(t.merchantN ?? t.merchant).toLowerCase()}`;
    const first = seen.get(key);
    if (first) out.set(t.id, first);
    else seen.set(key, t.id);
  }
  return out;
}
