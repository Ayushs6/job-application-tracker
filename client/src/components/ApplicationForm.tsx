import { useEffect, useMemo, useState } from "react";
import type { Application, Status } from "../types.ts";
import { api } from "../api/client.ts";
import { generateResumeFileName } from "../lib/resumeFilename.ts";
import { CopyButton, Field, inputCls } from "./ui.tsx";

interface Props {
  profiles: string[];
  statuses: string[];
  existing?: Application | null;
  onClose: () => void;
  onSaved: (app: Application) => void;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ApplicationForm({ profiles, statuses, existing, onClose, onSaved }: Props) {
  const isEdit = Boolean(existing);
  const [companyName, setCompanyName] = useState(existing?.companyName ?? "");
  const [jobRole, setJobRole] = useState(existing?.jobRole ?? "");
  const [profileCategory, setProfileCategory] = useState(existing?.profileCategory ?? profiles[0] ?? "Other");
  const [companyRoleName, setCompanyRoleName] = useState(existing?.companyRoleName ?? "");
  const [jobPostingUrl, setJobPostingUrl] = useState(existing?.jobPostingUrl ?? "");
  const [jobDescriptionLink, setJobDescriptionLink] = useState(existing?.jobDescriptionLink ?? "");
  const [resumePath, setResumePath] = useState(existing?.resumePath ?? "");
  const [dateApplied, setDateApplied] = useState(existing?.dateApplied ?? today());
  const [status, setStatus] = useState<Status>((existing?.status as Status) ?? "Applied");
  const [dateInterviewed, setDateInterviewed] = useState(existing?.dateInterviewed ?? "");
  const [pointOfContact, setPointOfContact] = useState(existing?.pointOfContact ?? "");
  const [contactEmail, setContactEmail] = useState(existing?.contactEmail ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatedName = useMemo(
    () => generateResumeFileName(companyName, profileCategory, dateApplied),
    [companyName, profileCategory, dateApplied],
  );

  const interviewedImplied = status === "Interviewed" || status === "Offer";
  useEffect(() => {
    if (interviewedImplied && !dateInterviewed) setDateInterviewed(dateApplied);
  }, [interviewedImplied, dateApplied, dateInterviewed]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) {
      setError("Company name is required.");
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      companyName: companyName.trim(),
      jobRole,
      profileCategory,
      companyRoleName,
      jobPostingUrl,
      jobDescriptionLink,
      resumePath,
      dateApplied,
      status,
      dateInterviewed: dateInterviewed || null,
      pointOfContact: pointOfContact || null,
      contactEmail: contactEmail || null,
      notes: notes || null,
    };
    try {
      const saved = isEdit
        ? await api.updateApplication(existing!.id, payload)
        : await api.createApplication(payload);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="my-6 w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            {isEdit ? "Edit Application" : "Add Application"}
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-200">✕</button>
        </div>

        {/* Live resume filename (§5) */}
        <div className="mb-5 rounded-lg border border-sky-700/50 bg-sky-950/40 p-3">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-sky-300">
            Save your resume locally as
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded bg-slate-800 px-2 py-1.5 text-sm text-emerald-300">
              {generatedName}
            </code>
            <CopyButton value={generatedName} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company Name *">
            <input className={inputCls} value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="OpenAI" />
          </Field>
          <Field label="Job Role" hint="Role title as listed by the company">
            <input className={inputCls} value={jobRole} onChange={(e) => setJobRole(e.target.value)} placeholder="Forward Deployed Engineer" />
          </Field>
          <Field label="Profile Category *" hint="Normalized internal category">
            <select className={inputCls} value={profileCategory} onChange={(e) => setProfileCategory(e.target.value)}>
              {profiles.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Company's Role Name" hint="The company's own custom title">
            <input className={inputCls} value={companyRoleName} onChange={(e) => setCompanyRoleName(e.target.value)} placeholder="MTS, Applied AI" />
          </Field>
          <Field label="Job Posting URL">
            <input className={inputCls} value={jobPostingUrl} onChange={(e) => setJobPostingUrl(e.target.value)} placeholder="https://…" />
          </Field>
          <Field label="Job Description Link">
            <input className={inputCls} value={jobDescriptionLink} onChange={(e) => setJobDescriptionLink(e.target.value)} placeholder="https://… or local path" />
          </Field>
          <Field label="Resume Path" hint="Local path where you saved the file">
            <input className={inputCls} value={resumePath} onChange={(e) => setResumePath(e.target.value)} placeholder="/Users/you/resumes/Resume_…pdf" />
          </Field>
          <Field label="Date Applied">
            <input type="date" className={inputCls} value={dateApplied} onChange={(e) => setDateApplied(e.target.value)} />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Date Interviewed" hint={interviewedImplied ? "Set because status is Interviewed/Offer" : undefined}>
            <input type="date" className={inputCls} value={dateInterviewed ?? ""} onChange={(e) => setDateInterviewed(e.target.value)} />
          </Field>
          <Field label="Point of Contact">
            <input className={inputCls} value={pointOfContact} onChange={(e) => setPointOfContact(e.target.value)} placeholder="Jamie Lee" />
          </Field>
          <Field label="Contact Email">
            <input type="email" className={inputCls} value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="jamie@company.com" />
          </Field>
        </div>

        <div className="mt-4">
          <Field label="Notes">
            <textarea className={`${inputCls} min-h-[72px]`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Referral, recruiter notes, prep reminders…" />
          </Field>
        </div>

        {error && <p className="mt-3 rounded-md bg-rose-950/60 px-3 py-2 text-sm text-rose-300">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-md px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50">
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Add Application"}
          </button>
        </div>
      </form>
    </div>
  );
}
