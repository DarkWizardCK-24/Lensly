"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Pencil } from "lucide-react";
import { catOf, EXPENSE_CATS, INCOME_CATS } from "@/lib/categories";
import type { EffTxn } from "@/lib/statement";

export function EditableMerchant({ t, onSave }: { t: EffTxn; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(t.merchantN);
  if (!editing) {
    return (
      <button onClick={() => { setV(t.merchantN); setEditing(true); }} className="group inline-flex items-center gap-1.5 text-left font-bold hover:text-brand" aria-label={`Edit merchant ${t.merchantN}`}>
        {t.merchantN}<Pencil size={12} className="opacity-0 transition group-hover:opacity-70" />
      </button>
    );
  }
  const done = () => { setEditing(false); if (v.trim() && v.trim() !== t.merchantN) onSave(v.trim()); };
  return <input autoFocus value={v} maxLength={60} onChange={(e) => setV(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") done(); if (e.key === "Escape") setEditing(false); }} aria-label="Merchant" className="h-8 w-40 rounded-lg border border-brand bg-surface px-2 text-sm outline-none" />;
}

export function CategorySelect({ t, onChange }: { t: EffTxn; onChange: (c: string) => void }) {
  const list = t.credit ? INCOME_CATS : EXPENSE_CATS;
  const suggested = t.category === t.suggested && !t.edited;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="size-2.5 shrink-0 rounded-full" style={{ background: catOf(t.category).color }} />
      <select value={t.category} onChange={(e) => onChange(e.target.value)} aria-label={`Category for ${t.merchantN}`} className={clsx("h-8 rounded-lg border border-border bg-surface px-1.5 text-xs font-semibold", suggested && "italic")} title={suggested ? "System-suggested category" : "Your category"}>
        {list.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </span>
  );
}
