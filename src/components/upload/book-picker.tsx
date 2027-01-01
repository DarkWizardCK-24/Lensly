"use client";

import { clsx } from "clsx";
import { BookPlus } from "lucide-react";
import type { ReportBook } from "@/lib/reports";

/** Pick the Report Book the statements go into, or create one. */
export function BookPicker({ books, selected, onSelect, onCreate }: { books: ReportBook[]; selected: string; onSelect: (id: string) => void; onCreate: () => void }) {
  return books.length === 0 ? (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-muted">You don&apos;t have a Report Book yet — create one to group your statements.</p>
        <button onClick={onCreate} className="grad-brand inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white"><BookPlus size={16} /> New Report Book</button>
      </div>
    ) : (
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Report Book">
        {books.map((b) => (
          <button key={b.id} role="radio" aria-checked={selected === b.id} onClick={() => onSelect(b.id)}
            className={clsx("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition", selected === b.id ? "border-brand bg-brand-soft text-brand" : "border-border bg-surface hover:bg-surface-muted")}>
            <span className="size-2.5 rounded-full" style={{ background: b.color }} /> {b.name}
          </button>
        ))}
        <button onClick={onCreate} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-brand/50 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"><BookPlus size={15} /> New book</button>
      </div>
    );
}
