import { sampleStatement } from "./samples";
import type { RawTxn } from "./types";

const fnv = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16).padStart(8, "0");

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Stable per-transaction fingerprint: the same statement row always hashes the same, so re-imports are detectable. */
export const fingerprint = (reportId: string, t: RawTxn) => `${reportId}:${fnv(`${reportId}|${t.date}|${t.debit}|${t.credit}|${norm(t.raw)}|${t.ref}`)}`;

export function planImport<T extends RawTxn>(reportId: string, selected: T[], alreadyImported: Set<string>) {
  const toImport: { txn: T; fp: string }[] = [];
  const skipped: { txn: T; fp: string; reason: string }[] = [];
  const seen = new Set<string>();
  for (const txn of selected) {
    const fp = fingerprint(reportId, txn);
    if (alreadyImported.has(fp) || seen.has(fp)) skipped.push({ txn, fp, reason: "Already imported" });
    else toImport.push({ txn, fp });
    seen.add(fp);
  }
  return { toImport, skipped };
}

export const balanceEffect = (items: { txn: RawTxn }[]) => items.reduce((s, i) => s + i.txn.credit - i.txn.debit, 0);

/** Map an extracted payment hint to a CashBook payment method. */
export const METHODS = ["Cash", "UPI", "Bank transfer", "Debit card", "Credit card", "Other"];

/** Default statement for pickers: the most recent text-extracted one (scanned statements are less complete). */
export function pickDefault<T extends { id: string }>(reports: T[]): T | null {
  const withSt = reports.map((r) => ({ r, st: sampleStatement(r.id) })).filter((x) => x.st);
  const text = withSt.filter((x) => x.st!.txns[0]?.source === "text");
  const pool = text.length ? text : withSt;
  return pool.sort((a, b) => (a.st!.meta.end < b.st!.meta.end ? 1 : -1))[0]?.r ?? null;
}
