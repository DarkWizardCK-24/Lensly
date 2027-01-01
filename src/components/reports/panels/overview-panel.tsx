"use client";

import { AlertTriangle, ArrowDownLeft, ArrowUpRight, CalendarClock, Copy, Minus, ScanText, TrendingUp, Wallet } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { catOf } from "@/lib/categories";
import { detectRecurring, type EffTxn, type Statement, type Summary } from "@/lib/statement";
import { PatternsPanel } from "@/components/reports/panels/patterns-panel";
import { Bar, Chip, Kpi, money } from "@/components/ui";

export const dshort = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function OverviewPanel({ st, txns, s }: { st: Statement; txns: EffTxn[]; s: Summary }) {
  const recurring = detectRecurring(txns);
  const fees = txns.filter((t) => t.category === "fees" && t.debit);
  const dups = txns.filter((t) => t.dupOf);
  const low = txns.filter((t) => t.confidence < 0.8);
  const ocr = st.txns.some((t) => t.source === "ocr");
  const merchants = [...txns.filter((t) => t.debit).reduce((m, t) => m.set(t.merchantN, (m.get(t.merchantN) ?? 0) + t.debit), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const days = Math.max(1, Math.round((Date.parse(st.meta.end) - Date.parse(st.meta.start)) / 86_400_000) + 1);

  return (
    <div className="space-y-4">
      {ocr && (
        <div role="status" className="card flex items-start gap-3 border-warning/40 p-4 text-sm">
          <ScanText className="mt-0.5 shrink-0 text-warning" size={18} aria-hidden />
          <p><strong>Scanned statement — OCR was used.</strong> {low.length} row{low.length === 1 ? " has" : "s have"} lower confidence. Check the highlighted values in the Transactions tab before relying on the totals.</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Money in" value={money(s.credits)} icon={ArrowDownLeft} tone="grad-income" sub={`${txns.filter((t) => t.credit).length} credits`} />
        <Kpi label="Money out" value={money(s.debits)} icon={ArrowUpRight} tone="grad-expense" sub={`${txns.filter((t) => t.debit).length} debits`} />
        <Kpi label={s.net >= 0 ? "Net saved" : "Net overspent"} value={money(Math.abs(s.net))} icon={Wallet} tone="grad-gold" sub={`Avg ${money(s.avgDaily)}/day out`} />
        <Kpi label="Balance" value={`${st.meta.opening === null ? "—" : money(st.meta.opening)} → ${st.meta.closing === null ? "—" : money(st.meta.closing)}`} icon={TrendingUp} tone="grad-sky" sub="Opening → closing (as printed)" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-bold">Spending by category</h3>
          <p className="text-sm text-muted">{dshort(st.meta.start)} – {dshort(st.meta.end)} · {days} days</p>
          <div className="mt-4 grid items-center gap-4 sm:grid-cols-[170px_1fr]">
            <div className="relative mx-auto h-[170px] w-[170px]" role="img" aria-label="Donut chart of spending by category">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={s.byCategory.map(([id, v]) => ({ name: catOf(id).name, value: v, color: catOf(id).color }))} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={3} cornerRadius={6} stroke="none" animationDuration={800}>
                  {s.byCategory.map(([id]) => <Cell key={id} fill={catOf(id).color} />)}</Pie></PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-xs text-muted">Total out</p><p className="text-sm font-extrabold">{money(s.debits)}</p></div></div>
            </div>
            <ul className="space-y-2.5">
              {s.byCategory.slice(0, 6).map(([id, v]) => (
                <li key={id}>
                  <div className="mb-1 flex justify-between gap-2 text-sm"><span className="flex items-center gap-2 font-semibold"><span className="size-2.5 rounded-full" style={{ background: catOf(id).color }} />{catOf(id).name}</span><span className="text-muted">{money(v)} · {Math.round((v / s.debits) * 100)}%</span></div>
                  <Bar value={v / s.debits} color={catOf(id).color} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-bold">Top merchants</h3>
          <p className="text-sm text-muted">Where most of the money went</p>
          <ul className="mt-4 space-y-3">
            {merchants.map(([m, v], i) => (
              <li key={m}><div className="mb-1 flex items-center justify-between gap-2 text-sm"><span className="flex items-center gap-2 font-semibold"><span className="grad-gold grid size-5 place-items-center rounded-md text-[10px] font-extrabold text-white">{i + 1}</span>{m}</span><span className="font-bold">{money(v)}</span></div>
                <Bar value={v / merchants[0][1]} gradient="grad-gold" /></li>
            ))}
          </ul>
        </div>
      </div>

      <PatternsPanel txns={txns} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <h3 className="flex items-center gap-2 font-bold"><CalendarClock size={18} className="text-brand" /> Recurring payments</h3>
          {recurring.length ? (
            <ul className="mt-3 space-y-2.5 text-sm">{recurring.map((r) => (
              <li key={r.merchant} className="flex items-center justify-between gap-2"><span className="font-semibold">{r.merchant}<span className="block text-xs font-normal text-muted">{r.count}× {r.every}</span></span><span className="text-right"><span className="block font-bold">{money(r.amount)}</span><Chip tone="warn">Probable</Chip></span></li>))}</ul>
          ) : <p className="mt-3 text-sm text-muted">No repeating payments found. Recurring patterns need at least two statement periods — upload more history for this account.</p>}
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="flex items-center gap-2 font-bold"><AlertTriangle size={18} className="text-warning" /> Worth a look</h3>
          <p className="text-sm text-muted">Review suggestions — not accusations.</p>
          <ul className="mt-3 space-y-3 text-sm">
            <li className="flex gap-3"><Copy size={16} className="mt-0.5 shrink-0 text-expense" /><span>{dups.length ? <><strong>{dups.length} possible duplicate debit{dups.length === 1 ? "" : "s"}</strong> ({money(dups.reduce((a, t) => a + t.debit, 0), 2)}): same date, amount and merchant as an earlier charge.</> : "No duplicate-looking debits found."}</span></li>
            <li className="flex gap-3"><Minus size={16} className="mt-0.5 shrink-0 text-muted" /><span>{fees.length ? <><strong>{fees.length} bank fee{fees.length === 1 ? "" : "s"}</strong> totalling {money(fees.reduce((a, t) => a + t.debit, 0), 2)}.</> : "No bank fees on this statement."}</span></li>
            <li className="flex gap-3"><ScanText size={16} className="mt-0.5 shrink-0 text-warning" /><span>{low.length ? <><strong>{low.length} low-confidence row{low.length === 1 ? "" : "s"}</strong> need a manual check.</> : "All rows were extracted with high confidence."}</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
