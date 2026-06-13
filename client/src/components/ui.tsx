import { useState, type ReactNode } from "react";
import type { Status } from "../types.ts";

export const STATUS_STYLES: Record<Status, string> = {
  Applied: "bg-slate-600/40 text-slate-200 ring-slate-400/30",
  Screening: "bg-sky-600/30 text-sky-200 ring-sky-400/30",
  "Interview Scheduled": "bg-indigo-600/30 text-indigo-200 ring-indigo-400/30",
  Interviewed: "bg-violet-600/30 text-violet-200 ring-violet-400/30",
  Offer: "bg-emerald-600/30 text-emerald-200 ring-emerald-400/30",
  Rejected: "bg-rose-600/30 text-rose-200 ring-rose-400/30",
  Ghosted: "bg-amber-600/30 text-amber-200 ring-amber-400/30",
  Withdrawn: "bg-zinc-600/30 text-zinc-300 ring-zinc-400/30",
};

export function StatusBadge({ status }: { status: Status }) {
  const cls = STATUS_STYLES[status] ?? STATUS_STYLES.Applied;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}>
      {status}
    </span>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard may be unavailable */
        }
      }}
      className="shrink-0 rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-sky-500 active:scale-95"
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-transparent" />
      {label ?? "Loading…"}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-md border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500";

export function fmtDate(d: string | null): string {
  if (!d) return "—";
  const parsed = new Date(d.length <= 10 ? `${d}T00:00:00` : d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}
