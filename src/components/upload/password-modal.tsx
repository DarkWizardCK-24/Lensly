"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { safeName } from "@/lib/file-checks";
import { Modal } from "@/components/ui";

export function PasswordModal({ open, error, onClose, onSubmit, fileName }: { open: boolean; error: string | null; onClose: () => void; onSubmit: (pw: string) => void; fileName: string }) {
  const [pw, setPw] = useState("");
  const close = () => { setPw(""); onClose(); };
  return (
    <Modal open={open} onClose={close} title="This file is password-protected">
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(pw); setPw(""); }} className="space-y-4">
        <p className="text-sm text-muted"><strong className="text-foreground">{safeName(fileName)}</strong> is encrypted. Enter its password to unlock it for analysis.</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Document password</span>
          <input autoFocus type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" className="h-12 w-full rounded-2xl border border-border bg-surface px-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/40" />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-expense">{error}</p>}
        <p className="flex items-start gap-2 rounded-xl bg-surface-muted p-3 text-xs text-muted"><ShieldCheck size={15} className="mt-0.5 shrink-0" aria-hidden /> Your password is used once, kept only in memory, and never saved, logged or sent anywhere except over HTTPS to unlock this file.</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-surface-muted">Cancel</button>
          <button type="submit" className="grad-brand rounded-xl px-5 py-2.5 text-sm font-bold text-white">Unlock</button>
        </div>
      </form>
    </Modal>
  );
}
