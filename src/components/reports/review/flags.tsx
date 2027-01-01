"use client";

import { CheckCheck, Copy, Pencil, ScanText } from "lucide-react";
import type { EffTxn } from "@/lib/statement";
import { Chip } from "@/components/ui";

const isLow = (t: EffTxn) => t.confidence < 0.8;

export const needsAttention = (t: EffTxn) => !!t.dupOf || isLow(t);

export function Flags({ t }: { t: EffTxn }) {
  return (
    <span className="flex flex-wrap gap-1">
      {t.dupOf && <Chip tone="bad" title="Same date, amount and merchant as an earlier debit"><Copy size={11} /> Possible duplicate</Chip>}
      {isLow(t) && <Chip tone={t.confidence < 0.6 ? "bad" : "warn"} title="Extracted with OCR — please check the values"><ScanText size={11} /> {Math.round(t.confidence * 100)}% sure</Chip>}
      {t.edited && <Chip tone="brand"><Pencil size={11} /> Corrected</Chip>}
      {t.reviewed && <Chip tone="ok"><CheckCheck size={11} /> Reviewed</Chip>}
    </span>
  );
}
