/**
 * Statement model + pure analysis functions for the Analyzer UI (Phase 4).
 * All money is integer minor units (paise). The sample statements below are GENERATED, clearly
 * illustrative data; the real parser/API replaces `sampleStatement` in Phase 5.
 */

export type RawTxn = {
  id: string;
  date: string; // YYYY-MM-DD as printed on the statement
  raw: string; // original extracted description (kept for audit)
  ref: string;
  debit: number;
  credit: number;
  balance: number | null; // running balance as printed (null when the statement has no balance column)
  source: "text" | "ocr";
  confidence: number; // 0..1
  merchant: string; // normalized
  suggested: string; // suggested category id
  method: string;
};

export type Meta = { bank: string; accountMask: string; opening: number | null; closing: number | null; start: string; end: string; openingSource?: string | null; closingSource?: string | null };

export type Statement = { meta: Meta; txns: RawTxn[] };

export type Edit = { category?: string; merchant?: string; reviewed?: boolean };

export type Edits = Record<string, Edit>;

export type EffTxn = RawTxn & { category: string; merchantN: string; edited: boolean; reviewed: boolean; dupOf?: string };
