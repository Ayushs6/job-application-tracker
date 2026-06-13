import { useEffect, useState } from "react";
import type { StatsResult } from "../types.ts";
import { api } from "../api/client.ts";
import { pct, Spinner } from "./ui.tsx";

function RateBar({ rate }: { rate: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round(rate * 100)}%` }} />
      </div>
      <span className="w-10 text-right text-xs tabular-nums text-slate-300">{pct(rate)}</span>
    </div>
  );
}

export function StatsView({ refreshKey }: { refreshKey: number }) {
  const [stats, setStats] = useState<StatsResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStats(null);
    api.getStats().then(setStats).catch((e) => setError(e.message));
  }, [refreshKey]);

  if (error) return <p className="text-rose-400">{error}</p>;
  if (!stats) return <Spinner label="Crunching numbers…" />;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Applications" value={String(stats.overall.total)} />
        <Stat label="Interviewed" value={String(stats.overall.interviewed)} />
        <Stat label="Offers" value={String(stats.overall.offers)} />
        <Stat label="Interview rate" value={pct(stats.overall.interviewRate)} accent />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Interview rate by profile category
        </h3>
        {stats.byProfile.length === 0 ? (
          <p className="text-sm text-slate-500">No data yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Profile</th>
                  <th className="px-4 py-2.5">Applied</th>
                  <th className="px-4 py-2.5">Interviewed</th>
                  <th className="px-4 py-2.5">Offers</th>
                  <th className="px-4 py-2.5">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {stats.byProfile.map((p) => (
                  <tr key={p.profileCategory}>
                    <td className="px-4 py-2.5 text-slate-200">{p.profileCategory}</td>
                    <td className="px-4 py-2.5 text-slate-400">{p.total}</td>
                    <td className="px-4 py-2.5 text-slate-400">{p.interviewed}</td>
                    <td className="px-4 py-2.5 text-slate-400">{p.offers}</td>
                    <td className="px-4 py-2.5"><RateBar rate={p.interviewRate} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Performance by resume version
        </h3>
        {stats.byResume.length === 0 ? (
          <p className="text-sm text-slate-500">No data yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Resume file</th>
                  <th className="px-4 py-2.5">Applied</th>
                  <th className="px-4 py-2.5">Interviewed</th>
                  <th className="px-4 py-2.5">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {stats.byResume.map((r) => (
                  <tr key={r.resumeFileName}>
                    <td className="px-4 py-2.5">
                      <code className="text-xs text-emerald-300">{r.resumeFileName}</code>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">{r.total}</td>
                    <td className="px-4 py-2.5 text-slate-400">{r.interviewed}</td>
                    <td className="px-4 py-2.5"><RateBar rate={r.interviewRate} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${accent ? "text-emerald-400" : "text-slate-100"}`}>{value}</div>
    </div>
  );
}
