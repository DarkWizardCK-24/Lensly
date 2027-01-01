import { ApiError } from "../api";
import type { BookInput, Report, ReportBook } from "./types";

export type ApiBook = { id: string; name: string; description: string; color: string; icon_key: string; created_at: string; report_count: number };

export type ApiReport = {
  id: string; name: string; period_label: string; report_book_id: string; source: string; size_bytes: number; sha256: string; credits_minor: number; debits_minor: number;
  transaction_count: number; reviewed_count: number; reconciliation_status: Report["reconStatus"]; current_version: number; created_at: string;
};

export const toBook = (b: ApiBook): ReportBook => ({ id: b.id, name: b.name, description: b.description, color: b.color, icon: b.icon_key, createdAt: Date.parse(b.created_at), reportCount: b.report_count });

export const toReport = (r: ApiReport): Report => ({
  id: r.id, bookId: r.report_book_id, name: r.name, source: r.source, sizeBytes: r.size_bytes, period: r.period_label, status: "analyzed", createdAt: Date.parse(r.created_at),
  sha256: r.sha256, creditsMinor: r.credits_minor, debitsMinor: r.debits_minor, reconStatus: r.reconciliation_status, txnCount: r.transaction_count,
  reviewedCount: r.reviewed_count, currentVersion: r.current_version,
});

export const bookBody = (b: Partial<BookInput>) => ({
  ...(b.name !== undefined && { name: b.name }),
  ...(b.description !== undefined && { description: b.description }),
  ...(b.color !== undefined && { color: b.color }),
  ...(b.icon !== undefined && { icon_key: b.icon }),
});

export const msg = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
