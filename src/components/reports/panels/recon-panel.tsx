"use client";

import { clsx } from "clsx";
import { AlertTriangle, CheckCircle2, Equal, Minus, Plus } from "lucide-react";
import type { Recon, Statement } from "@/lib/statement";
import { dshort } from "@/components/reports/panels/overview-panel";
import { Chip, money } from "@/components/ui";

const STATUS = {
  reconciled: { label: "Reconciled", tone: "ok" as const, text: "Opening balance + credits − debits equals the closing balance, and every running balance matches." },
  warnings: { label: "Reconciled with warnings", tone: "warn" as const, text: "The totals match, but some running balances on the statement don't follow from the previous row. The rows are listed below — likely an extraction or print error." },
  not_reconciled: { label: "Not reconciled", tone: "bad" as const, text: "The extracted transactions don't add up to the statement's closing balance. Something may be missing or misread — the difference is shown, not hidden." },
  unknown: { label: "Unable to reconcile", tone: "muted" as const, text: "This statement doesn't provide a closing balance, so it can't be checked." },
};

function Row({ label, value, sign: Sign, strong }: { label: string; value: string; sign?: typeof Plus; strong?: boolean }) {
  return (
    <div className={clsx("flex items-center justify-between gap-3 py-2.5", strong && "border-t border-border pt-4 font-extrabold")}>
      <span className="flex items-center gap-2 text-muted">{Sign && <Sign size={14} aria-hidden />}{label}</span>
      <span className={strong ? "text-lg" : "font-semibold"}>{value}</span>
    </div>
  );
}

export function ReconPanel({ st, r }: { st: Statement; r: Recon }) {
  const S = STATUS[r.status];
  const tone = { ok: "border-income/40", warn: "border-warning/50", bad: "border-expense/40", muted: "border-border" }[S.tone];
  return (
    <div className="space-y-4">
      <div className={clsx("card p-5", tone)}>
        <div className="flex flex-wrap items-center gap-3"><Chip tone={S.tone}>{r.status === "reconciled" ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />} {S.label}</Chip></div>
        <p className="mt-2 text-sm">{S.text}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-2 font-bold">Balance check</h3>
          <Row label={`Opening balance${st.meta.openingSource === "derived" ? " (derived from the first row)" : ""}`} value={st.meta.opening === null ? "Not provided" : money(st.meta.opening, 2)} />
          <Row label="Total credits" value={money(r.credits, 2)} sign={Plus} />
          <Row label="Total debits" value={money(r.debits, 2)} sign={Minus} />
          <Row label="Expected closing" value={st.meta.opening === null ? "—" : money(r.expectedClosing, 2)} sign={Equal} strong />
          <Row label="Closing on the statement" value={r.statementClosing === null ? "Not provided" : money(r.statementClosing, 2)} />
          <div className={clsx("mt-2 rounded-xl p-3 text-sm font-bold", r.difference === 0 && r.statementClosing !== null ? "bg-income/10 text-income" : r.statementClosing === null ? "bg-surface-muted text-muted" : "bg-expense/10 text-expense")}>
            {r.statementClosing === null ? "No closing balance to compare." : r.difference === 0 ? "Difference: ₹0.00 — balances agree." : `Difference: ${money(r.difference, 2)} (statement ${r.difference > 0 ? "higher" : "lower"} than the extracted total).`}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="mb-2 font-bold">How we check</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><strong className="text-foreground">Sign convention:</strong> credits add to the balance and debits subtract, as printed on this statement.</li>
            <li><strong className="text-foreground">Transactions extracted:</strong> {st.txns.length}.</li>
            <li><strong className="text-foreground">Running balances:</strong> each row is compared with the previous printed balance ± its own amount.</li>
            {st.meta.openingSource === "derived" && <li><strong className="text-foreground">Weaker check:</strong> the opening balance was worked out from the first row, not printed, so only the chain of running balances is really being verified.</li>}
            <li>We never adjust or invent transactions to force a match.</li>
          </ul>
        </div>
      </div>
      {r.rowIssues.length > 0 && (
        <div className="card overflow-x-auto p-5">
          <h3 className="mb-3 font-bold">Rows whose running balance doesn&apos;t follow ({r.rowIssues.length})</h3>
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted"><th className="py-2">Row</th><th>Date</th><th>Description</th><th className="text-right">Expected</th><th className="text-right">Printed</th></tr></thead>
            <tbody>{r.rowIssues.map((i) => { const t = st.txns[i.index]; return (
              <tr key={i.id} className="border-b border-border/60"><td className="py-2.5">#{i.index + 1}</td><td>{dshort(t.date)}</td><td className="max-w-[220px] truncate">{t.raw}</td><td className="text-right">{money(i.expected, 2)}</td><td className="text-right font-bold text-expense">{money(i.printed, 2)}</td></tr>); })}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
