"use client";

import { catOf } from "@/lib/categories";
import { spendingPatterns, type EffTxn } from "@/lib/statement";
import { dshort } from "@/components/reports/panels/overview-panel";
import { Bar, money } from "@/components/ui";

function CashflowLine({ points }: { points: { date: string; net: number }[] }) {
  const w = 320, h = 110, pad = 6;
  const nets = points.map((p) => p.net);
  const lo = Math.min(0, ...nets), hi = Math.max(0, ...nets), span = hi - lo || 1;
  const x = (i: number) => pad + (points.length === 1 ? (w - 2 * pad) / 2 : (i / (points.length - 1)) * (w - 2 * pad));
  const y = (v: number) => pad + (1 - (v - lo) / span) * (h - 2 * pad);
  const last = points[points.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-28 w-full" role="img" aria-label={`Cumulative cash flow across ${points.length} active days, ending at ${last.net < 0 ? "−" : ""}${money(Math.abs(last.net))}`}>
      <line x1={pad} x2={w - pad} y1={y(0)} y2={y(0)} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="4 4" />
      <polyline fill="none" stroke={last.net >= 0 ? "var(--income, #0a7040)" : "var(--expense, #c0231a)"} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" points={points.map((p, i) => `${x(i)},${y(p.net)}`).join(" ")} />
      <circle cx={x(points.length - 1)} cy={y(last.net)} r={4} fill={last.net >= 0 ? "var(--income, #0a7040)" : "var(--expense, #c0231a)"} />
    </svg>
  );
}

export function PatternsPanel({ txns }: { txns: EffTxn[] }) {
  const p = spendingPatterns(txns);
  if (!p.cashflow.length) return null;
  const maxDay = Math.max(1, ...p.weekdays.map((d) => d.total));
  const busiest = p.weekdays.reduce((a, b) => (b.total > a.total ? b : a));
  const end = p.cashflow[p.cashflow.length - 1];
  return (
    <section aria-labelledby="patterns-h" className="space-y-4">
      <h3 id="patterns-h" className="text-lg font-extrabold">Spending patterns</h3>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <h4 className="font-bold">By day of week</h4>
          <p className="text-sm text-muted">{busiest.total ? <>{busiest.label} is your heaviest day ({money(busiest.total)})</> : "No debits to chart"}</p>
          <ul className="mt-3 space-y-2">
            {p.weekdays.map((d) => (
              <li key={d.label} className="grid grid-cols-[34px_1fr_auto] items-center gap-2 text-sm">
                <span className="font-semibold">{d.label}</span>
                <Bar value={d.total / maxDay} gradient={d.label === busiest.label && d.total ? "grad-brand" : "grad-gold"} />
                <span className="text-right text-muted">{money(d.total)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h4 className="font-bold">Largest payments</h4>
          <p className="text-sm text-muted">{p.peakDay ? <>Peak day {dshort(p.peakDay.date)}: {money(p.peakDay.total)}</> : "No debits"}</p>
          <ol className="mt-3 space-y-2.5 text-sm">
            {p.largest.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="min-w-0"><span className="block truncate font-semibold">{t.merchantN}</span><span className="text-xs text-muted">{dshort(t.date)} · {catOf(t.category).name}</span></span>
                <span className="shrink-0 font-bold">{money(t.debit)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card p-5">
          <h4 className="font-bold">Cash flow over time</h4>
          <p className="text-sm text-muted">Running net since the first transaction: <strong className={`whitespace-nowrap ${end.net >= 0 ? "text-income" : "text-expense"}`}>{end.net < 0 ? "−" : "+"}{money(Math.abs(end.net))}</strong></p>
          <div className="mt-3"><CashflowLine points={p.cashflow} /></div>
          <p className="mt-1 flex justify-between text-xs text-muted"><span>{dshort(p.cashflow[0].date)}</span><span>{dshort(end.date)}</span></p>
        </div>
      </div>
    </section>
  );
}
