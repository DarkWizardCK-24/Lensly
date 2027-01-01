"use client";

import { useState } from "react";
import type { Report } from "@/lib/reports";
import { Modal } from "@/components/ui";

export function RenameModal({ report, onClose, onSave }: { report: Report | null; onClose: () => void; onSave: (n: string) => void }) {
  const [v, setV] = useState("");
  const [seen, setSeen] = useState<string | null>(null);
  if (report && seen !== report.id) { setSeen(report.id); setV(report.name); }
  return (
    <Modal open={report !== null} onClose={onClose} title="Rename report">
      <form onSubmit={(e) => { e.preventDefault(); if (v.trim().length >= 2) onSave(v.trim()); }} className="space-y-4">
        <input value={v} onChange={(e) => setV(e.target.value)} autoFocus maxLength={80} aria-label="Report name" className="h-12 w-full rounded-2xl border border-border bg-surface px-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/40" />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-surface-muted">Cancel</button>
          <button type="submit" className="grad-brand rounded-xl px-5 py-2.5 text-sm font-bold text-white">Save</button>
        </div>
      </form>
    </Modal>
  );
}
