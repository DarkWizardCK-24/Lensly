import { addDays } from "./dates";
import type { RawTxn, Statement } from "./types";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hashSeed = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

type Tpl = { m: string; raw: (n: number) => string; cat: string; lo: number; hi: number; method: string; w: number };

const PERSONAL: Tpl[] = [
  { m: "Swiggy", raw: (n) => `UPI-SWIGGY-ORDER ${n}`, cat: "food", lo: 25000, hi: 65000, method: "UPI", w: 4 },
  { m: "FreshMart", raw: (n) => `POS ${n} FRESHMART`, cat: "food", lo: 80000, hi: 280000, method: "Debit card", w: 2 },
  { m: "RideNow", raw: (n) => `UPI-RIDENOW-${n}`, cat: "transport", lo: 12000, hi: 50000, method: "UPI", w: 3 },
  { m: "Indian Oil", raw: (n) => `POS ${n} INDIAN OIL`, cat: "transport", lo: 150000, hi: 300000, method: "Debit card", w: 1 },
  { m: "ShopKart", raw: (n) => `ECOM ${n} SHOPKART`, cat: "shopping", lo: 40000, hi: 350000, method: "Debit card", w: 2 },
  { m: "CineMax", raw: (n) => `UPI-CINEMAX-${n}`, cat: "fun", lo: 30000, hi: 90000, method: "UPI", w: 1 },
  { m: "CareChem", raw: (n) => `POS ${n} CARECHEM`, cat: "health", lo: 20000, hi: 90000, method: "Debit card", w: 1 },
];

type Monthly = { m: string; raw: string; cat: string; amt: number; day: number; credit?: boolean; method: string };

type Cfg = {
  id: string;
  bank: string;
  mask: string;
  start: string;
  days: number;
  opening?: number;
  monthly: Monthly[];
  daily: Tpl[];
  boost?: number; // extra delivery orders
  ocr?: boolean;
  closingDelta?: number; // statement prints a closing balance this far from the extracted total
  typoAt?: number; // index of a row whose printed balance is wrong
  duplicate?: boolean;
};

const PERSONAL_MONTHLY: Monthly[] = [
  { m: "Acme Corp", raw: "NEFT-ACME CORP-SALARY", cat: "salary", amt: 8500000, day: 0, credit: true, method: "Bank transfer" },
  { m: "Landlord", raw: "NEFT-RENT-LANDLORD", cat: "housing", amt: 2200000, day: 1, method: "Bank transfer" },
  { m: "Netflix", raw: "ACH D- NETFLIX.COM", cat: "subs", amt: 49900, day: 4, method: "Other" },
  { m: "TuneBox", raw: "ACH D- TUNEBOX PREMIUM", cat: "subs", amt: 19900, day: 6, method: "Other" },
  { m: "City Power", raw: "BBPS-CITY POWER BILL", cat: "utilities", amt: 168000, day: 11, method: "UPI" },
];

const BUSINESS_MONTHLY: Monthly[] = [
  { m: "Northwind Studio", raw: "NEFT-NORTHWIND STUDIO-INV", cat: "income", amt: 4200000, day: 8, credit: true, method: "Bank transfer" },
  { m: "WorkSpace Co", raw: "NEFT-WORKSPACE CO RENT", cat: "housing", amt: 1800000, day: 1, method: "Bank transfer" },
  { m: "Cloudhost", raw: "ACH D- CLOUDHOST", cat: "subs", amt: 129900, day: 5, method: "Other" },
  { m: "Pixelcraft", raw: "ACH D- PIXELCRAFT SOFTWARE", cat: "subs", amt: 35000, day: 5, method: "Other" },
];

const CFG: Record<string, Cfg> = {
  r1: { id: "r1", bank: "Sample Bank", mask: "••4821", start: "2026-09-01", days: 30, opening: 4200000, monthly: PERSONAL_MONTHLY, daily: PERSONAL, duplicate: true },
  r2: { id: "r2", bank: "Sample Bank", mask: "••4821", start: "2026-10-01", days: 31, monthly: PERSONAL_MONTHLY, daily: PERSONAL, boost: 0.45, typoAt: 22 },
  r3: { id: "r3", bank: "Sample Bank", mask: "••7710", start: "2026-07-01", days: 92, opening: 1500000, monthly: BUSINESS_MONTHLY, daily: PERSONAL.slice(0, 3), closingDelta: 125000 },
  r4: { id: "r4", bank: "Sample Bank", mask: "••0932", start: "2026-10-01", days: 31, opening: 800000, monthly: [{ ...PERSONAL_MONTHLY[0], amt: 4200000, raw: "NEFT-JOINT CONTRIBUTION" }], daily: PERSONAL.slice(0, 4), ocr: true },
};

const memo = new Map<string, Statement>();

/** Statements parsed by the server for the signed-in user (hydrated from storage by the reports provider). */
const registry = new Map<string, Statement>();

export const registerStatement = (id: string, st: Statement) => void registry.set(id, st);

export const unregisterStatement = (id: string) => void registry.delete(id);

export const clearRegistry = () => registry.clear();

/** Deterministic illustrative statement for a sample report id (null for anything else). */
export function sampleStatement(reportId: string): Statement | null {
  if (registry.has(reportId)) return registry.get(reportId)!;
  if (memo.has(reportId)) return memo.get(reportId)!;
  const c = CFG[reportId];
  if (!c) return null;
  const rnd = mulberry32(hashSeed(reportId));
  const opening = c.opening ?? (c.id === "r2" ? sampleStatement("r1")!.txns.at(-1)!.balance! : 0);
  type Ev = { date: string; m: string; raw: string; cat: string; amt: number; credit: boolean; method: string };
  const events: Ev[] = [];

  const months = Math.max(1, Math.round(c.days / 30));
  for (let k = 0; k < months; k++) {
    const mStart = addDays(c.start, k * 30);
    for (const mo of c.monthly) events.push({ date: addDays(mStart, mo.day), m: mo.m, raw: mo.raw, cat: mo.cat, amt: mo.amt, credit: !!mo.credit, method: mo.method });
  }
  const total = c.daily.reduce((s, t) => s + t.w, 0);
  for (let d = 0; d < c.days; d++) {
    const n = Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      let pick = rnd() * total;
      const tpl = c.daily.find((t) => (pick -= t.w) < 0) ?? c.daily[0];
      const amt = Math.round((tpl.lo + rnd() * (tpl.hi - tpl.lo)) / 100) * 100;
      events.push({ date: addDays(c.start, d), m: tpl.m, raw: tpl.raw(1000 + Math.floor(rnd() * 8999)), cat: tpl.cat, amt, credit: false, method: tpl.method });
    }
    if (c.boost && rnd() < c.boost) events.push({ date: addDays(c.start, d), m: "Swiggy", raw: `UPI-SWIGGY-ORDER ${1000 + Math.floor(rnd() * 8999)}`, cat: "food", amt: Math.round((30000 + rnd() * 40000) / 100) * 100, credit: false, method: "UPI" });
    if (d % 9 === 3) events.push({ date: addDays(c.start, d), m: "Bank", raw: "SMS ALERT CHARGES", cat: "fees", amt: 1770, credit: false, method: "Other" });
  }
  events.push({ date: addDays(c.start, 17), m: "Bank", raw: "LATE PAYMENT FEE", cat: "fees", amt: 59000, credit: false, method: "Other" });
  if (c.duplicate) for (let i = 0; i < 2; i++) events.push({ date: addDays(c.start, 12), m: "ShopKart", raw: "ECOM 4471 SHOPKART", cat: "shopping", amt: 149900, credit: false, method: "Debit card" });

  events.sort((a, b) => (a.date === b.date ? Number(b.credit) - Number(a.credit) : a.date < b.date ? -1 : 1));
  let bal = opening;
  const txns: RawTxn[] = events.map((e, i) => {
    bal += e.credit ? e.amt : -e.amt;
    const low = c.ocr && (i % 7 === 3 || i === 5);
    return {
      id: `${reportId}-${i + 1}`,
      date: e.date,
      raw: e.raw,
      ref: `REF${String(40000 + i * 37).padStart(6, "0")}`,
      debit: e.credit ? 0 : e.amt,
      credit: e.credit ? e.amt : 0,
      balance: c.typoAt === i ? bal + 50000 : bal,
      source: c.ocr ? "ocr" : "text",
      confidence: c.ocr ? (low ? (i === 5 ? 0.46 : 0.68) : 0.9) : 0.98,
      merchant: e.m,
      suggested: e.cat,
      method: e.method,
    };
  });
  const st: Statement = { meta: { bank: c.bank, accountMask: c.mask, opening, closing: bal + (c.closingDelta ?? 0), start: c.start, end: addDays(c.start, c.days - 1) }, txns };
  memo.set(reportId, st);
  return st;
}
