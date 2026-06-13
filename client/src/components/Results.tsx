import type { Application } from "../types.ts";
import { fmtDate, StatusBadge } from "./ui.tsx";

interface Props {
  items: Application[];
  view: "list" | "grid";
  groupByProfile: boolean;
  onSelect: (app: Application) => void;
}

export function Results({ items, view, groupByProfile, onSelect }: Props) {
  if (!groupByProfile) {
    return <Section items={items} view={view} onSelect={onSelect} />;
  }

  // Group by profileCategory, preserving the order items arrived in.
  const groups = new Map<string, Application[]>();
  for (const item of items) {
    const key = item.profileCategory || "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }

  return (
    <div className="space-y-8">
      {[...groups.entries()].map(([category, groupItems]) => (
        <section key={category}>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {category}
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">{groupItems.length}</span>
          </h3>
          <Section items={groupItems} view={view} onSelect={onSelect} />
        </section>
      ))}
    </div>
  );
}

function Section({ items, view, onSelect }: Omit<Props, "groupByProfile">) {
  if (view === "grid") {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((app) => (
          <Card key={app.id} app={app} onSelect={onSelect} />
        ))}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-lg border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-800/60 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-2.5">Company</th>
            <th className="px-4 py-2.5">Role / Profile</th>
            <th className="px-4 py-2.5">Applied</th>
            <th className="px-4 py-2.5">Status</th>
            <th className="px-4 py-2.5">Interviewed</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {items.map((app) => (
            <tr
              key={app.id}
              onClick={() => onSelect(app)}
              className="cursor-pointer transition hover:bg-slate-800/40"
            >
              <td className="px-4 py-3 font-medium text-slate-100">{app.companyName}</td>
              <td className="px-4 py-3 text-slate-300">
                <div>{app.jobRole || app.companyRoleName || "—"}</div>
                <div className="text-xs text-slate-500">{app.profileCategory}</div>
              </td>
              <td className="px-4 py-3 text-slate-400">{fmtDate(app.dateApplied)}</td>
              <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
              <td className="px-4 py-3 text-slate-400">{app.interviewed ? "✓" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Card({ app, onSelect }: { app: Application; onSelect: (a: Application) => void }) {
  return (
    <button
      onClick={() => onSelect(app)}
      className="flex h-full flex-col gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:border-slate-600 hover:bg-slate-800/50"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-100">{app.companyName}</h4>
        <StatusBadge status={app.status} />
      </div>
      <p className="text-sm text-slate-300">{app.jobRole || app.companyRoleName || "—"}</p>
      <p className="text-xs text-slate-500">{app.profileCategory}</p>
      <div className="mt-auto flex items-center justify-between pt-2 text-xs text-slate-500">
        <span>Applied {fmtDate(app.dateApplied)}</span>
        {app.interviewed && <span className="text-violet-400">Interviewed ✓</span>}
      </div>
    </button>
  );
}
