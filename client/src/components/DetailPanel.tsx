import { useEffect, useState } from "react";
import type { Application, FollowUp } from "../types.ts";
import { api } from "../api/client.ts";
import { CopyButton, fmtDate, inputCls, Spinner, StatusBadge } from "./ui.tsx";

const FOLLOWUP_HELPER =
  "Whenever you want to follow up just keep on sending your resume with new subject line every time :) Don't say you are following up on the previous application.";

interface Props {
  app: Application;
  onClose: () => void;
  onEdit: (app: Application) => void;
  onChanged: (app: Application) => void;
}

export function DetailPanel({ app, onClose, onEdit, onChanged }: Props) {
  const [followups, setFollowups] = useState<FollowUp[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [fuDate, setFuDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    api.listFollowUps(app.id).then((f) => {
      if (alive) setFollowups(f);
    });
    return () => {
      alive = false;
    };
  }, [app.id]);

  async function logFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) return;
    setSubmitting(true);
    const created = await api.createFollowUp(app.id, {
      date: fuDate,
      subjectLineUsed: subject.trim(),
      note: note.trim() || undefined,
    });
    setFollowups((prev) => [created, ...(prev ?? [])]);
    setSubject("");
    setNote("");
    setShowForm(false);
    setSubmitting(false);
  }

  const link = (url: string, label: string) =>
    url ? (
      <a href={url} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline break-all">{label}</a>
    ) : (
      <span className="text-slate-500">—</span>
    );

  return (
    <div className="fixed inset-0 z-30 flex justify-end bg-black/50" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-md overflow-y-auto border-l border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">{app.companyName}</h2>
            <p className="text-sm text-slate-400">{app.jobRole || app.companyRoleName || app.profileCategory}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">✕</button>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <StatusBadge status={app.status} />
          {app.interviewed && (
            <span className="rounded-full bg-violet-600/20 px-2 py-0.5 text-xs text-violet-300 ring-1 ring-violet-500/30">
              Interviewed
            </span>
          )}
          <button
            onClick={() => onEdit(app)}
            className="ml-auto rounded-md border border-slate-600 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
          >
            Edit
          </button>
        </div>

        {/* Generated resume filename */}
        <div className="mb-4 rounded-lg border border-slate-700 bg-slate-800/50 p-3">
          <div className="mb-1 text-xs uppercase tracking-wide text-slate-400">Resume filename</div>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate text-sm text-emerald-300">{app.resumeFileName}</code>
            <CopyButton value={app.resumeFileName} />
          </div>
          {app.resumePath && <div className="mt-2 break-all text-xs text-slate-500">Path: {app.resumePath}</div>}
        </div>

        {/* Metadata */}
        <dl className="mb-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <Meta label="Profile" value={app.profileCategory} />
          <Meta label="Company's role name" value={app.companyRoleName || "—"} />
          <Meta label="Date applied" value={fmtDate(app.dateApplied)} />
          <Meta label="Date interviewed" value={fmtDate(app.dateInterviewed)} />
          <Meta label="Point of contact" value={app.pointOfContact || "—"} />
          <Meta label="Contact email" value={app.contactEmail || "—"} />
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Job posting</dt>
            <dd>{link(app.jobPostingUrl, "View posting")}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Job description</dt>
            <dd>{link(app.jobDescriptionLink, "View JD")}</dd>
          </div>
        </dl>

        {app.notes && (
          <div className="mb-6">
            <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">Notes</div>
            <p className="whitespace-pre-wrap rounded-md bg-slate-800/50 p-3 text-sm text-slate-300">{app.notes}</p>
          </div>
        )}

        {/* Quick status timeline */}
        <StatusTimeline app={app} onChanged={onChanged} />

        {/* Follow-ups */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Follow-ups</h3>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500"
            >
              Log Follow-Up
            </button>
          </div>

          <p className="mb-3 rounded-md border border-emerald-700/40 bg-emerald-950/30 p-2.5 text-xs italic text-emerald-300">
            {FOLLOWUP_HELPER}
          </p>

          {showForm && (
            <form onSubmit={logFollowUp} className="mb-4 space-y-2 rounded-md border border-slate-700 bg-slate-800/50 p-3">
              <input type="date" className={inputCls} value={fuDate} onChange={(e) => setFuDate(e.target.value)} />
              <input
                className={inputCls}
                placeholder="New subject line used…"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <textarea className={inputCls} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button
                type="submit"
                disabled={submitting || !subject.trim()}
                className="w-full rounded-md bg-sky-600 py-1.5 text-sm text-white hover:bg-sky-500 disabled:opacity-50"
              >
                {submitting ? "Saving…" : "Save Follow-Up"}
              </button>
            </form>
          )}

          {followups === null ? (
            <Spinner />
          ) : followups.length === 0 ? (
            <p className="text-sm text-slate-500">No follow-ups logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {followups.map((f) => (
                <li key={f.id} className="rounded-md border border-slate-700 bg-slate-800/40 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200">{f.subjectLineUsed}</span>
                    <span className="text-xs text-slate-500">{fmtDate(f.date)}</span>
                  </div>
                  {f.note && <p className="mt-1 text-xs text-slate-400">{f.note}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="text-slate-200">{value}</dd>
    </div>
  );
}

const ALL_STATUSES: Application["status"][] = [
  "Applied",
  "Screening",
  "Interview Scheduled",
  "Interviewed",
  "Offer",
  "Rejected",
  "Ghosted",
  "Withdrawn",
];

function StatusTimeline({ app, onChanged }: { app: Application; onChanged: (a: Application) => void }) {
  const [busy, setBusy] = useState(false);
  async function setStatus(status: Application["status"]) {
    if (status === app.status) return;
    setBusy(true);
    const updated = await api.updateApplication(app.id, { status });
    onChanged(updated);
    setBusy(false);
  }
  return (
    <div>
      <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">Update status</div>
      <div className="flex flex-wrap gap-1.5">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            disabled={busy}
            onClick={() => setStatus(s)}
            className={`rounded-full px-2.5 py-1 text-xs ring-1 ring-inset transition disabled:opacity-50 ${
              s === app.status
                ? "bg-sky-600 text-white ring-sky-400"
                : "bg-slate-800 text-slate-300 ring-slate-600 hover:bg-slate-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
