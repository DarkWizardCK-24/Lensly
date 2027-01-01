"use client";

import { clsx } from "clsx";
import { CheckCircle2, CircleHelp, ThumbsDown, ThumbsUp, TrendingUp } from "lucide-react";
import type { Rec } from "@/lib/statement";
import { Chip, Kpi, money } from "@/components/ui";

export type RecState = { status: "new" | "reviewed" | "dismissed" | "completed"; helpful?: boolean | null };

const PRI = { high: "bad", medium: "warn", low: "muted" } as const;

const CONF = { high: "ok", medium: "warn", low: "muted" } as const;

export function RecsPanel({ recs, state, setState, tooLittle }: { recs: Rec[]; state: Record<string, RecState>; setState: (k: string, s: Partial<RecState>) => void; tooLittle: boolean }) {
  const get = (k: string): RecState => state[k] ?? { status: "new" };
  const open = recs.filter((r) => get(r.key).status !== "dismissed");
  const potential = open.reduce((a, r) => a + (r.savings?.minor ?? 0), 0);
  const realized = recs.filter((r) => get(r.key).status === "completed").reduce((a, r) => a + (r.savings?.minor ?? 0), 0);

  if (tooLittle || recs.length === 0) {
    return <div className="card grid place-items-center p-10 text-center"><CircleHelp className="text-muted" size={28} /><p className="mt-2 text-lg font-bold">{tooLittle ? "Not enough data yet" : "Nothing stands out"}</p><p className="mt-1 max-w-md text-sm text-muted">{tooLittle ? "This statement has too few transactions to draw reliable conclusions. Add more history and we'll look again." : "We didn't find anything worth flagging in this period."}</p></div>;
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Potential savings (upper bound)" value={money(potential)} icon={TrendingUp} tone="grad-gold" sub="Estimates, not promises" />
        <Kpi label="Marked as done" value={money(realized)} icon={CheckCircle2} tone="grad-income" sub="From completed ideas" />
        <Kpi label="Ideas" value={`${open.length} open`} icon={CircleHelp} tone="grad-sky" sub={`${recs.length - open.length} dismissed`} />
      </div>
      {recs.map((r) => {
        const st = get(r.key);
        return (
          <article key={r.key} className={clsx("card p-5", st.status === "dismissed" && "opacity-55")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-lg font-extrabold">{r.title}</h3><p className="mt-1 text-sm text-muted">{r.explanation}</p></div>
              <div className="flex flex-wrap gap-1.5"><Chip tone={PRI[r.priority]}>{r.priority} priority</Chip><Chip tone={CONF[r.confidence]}>{r.confidence} confidence</Chip></div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div><p className="text-xs font-bold uppercase tracking-wide text-muted">Evidence · {r.range}</p>
                <ul className="mt-2 space-y-1 text-sm">{r.evidence.map((e) => <li key={e} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />{e}</li>)}</ul></div>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted">Observed spend:</span> <strong>{money(r.currentSpend, 2)}</strong></p>
                <p><span className="text-muted">Suggested action:</span> {r.action}</p>
                {r.savings && <p className="rounded-xl bg-warning/10 p-3"><span className="font-bold">Estimated saving: up to {money(r.savings.minor, 2)}</span><span className="mt-0.5 block text-xs text-muted">Assumption: {r.savings.assumption}</span></p>}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              {(["new", "reviewed", "completed", "dismissed"] as const).map((s) => (
                <button key={s} onClick={() => setState(r.key, { status: s })} aria-pressed={st.status === s} className={clsx("rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize transition", st.status === s ? "border-brand bg-brand-soft text-brand" : "border-border hover:bg-surface-muted")}>{s}</button>
              ))}
              <span className="ml-auto flex items-center gap-1.5 text-xs text-muted">Helpful?
                <button onClick={() => setState(r.key, { helpful: st.helpful === true ? null : true })} aria-pressed={st.helpful === true} aria-label="Helpful" className={clsx("grid size-8 place-items-center rounded-lg border border-border hover:bg-surface-muted", st.helpful === true && "border-income bg-income/10 text-income")}><ThumbsUp size={14} /></button>
                <button onClick={() => setState(r.key, { helpful: st.helpful === false ? null : false })} aria-pressed={st.helpful === false} aria-label="Not helpful" className={clsx("grid size-8 place-items-center rounded-lg border border-border hover:bg-surface-muted", st.helpful === false && "border-expense bg-expense/10 text-expense")}><ThumbsDown size={14} /></button>
              </span>
            </div>
          </article>
        );
      })}
      <p className="text-xs text-muted">Suggestions are based only on this statement. They are not tax, investment, credit or legal advice, and nothing is changed in your accounts.</p>
    </div>
  );
}
