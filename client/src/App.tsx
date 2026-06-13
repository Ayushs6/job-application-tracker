import { useEffect, useMemo, useRef, useState } from "react";
import type { Application, Filters, SortKey } from "./types.ts";
import { api } from "./api/client.ts";
import { useApplications } from "./hooks/useApplications.ts";
import { Results } from "./components/Results.tsx";
import { ApplicationForm } from "./components/ApplicationForm.tsx";
import { DetailPanel } from "./components/DetailPanel.tsx";
import { StatsView } from "./components/StatsView.tsx";
import { inputCls, Spinner } from "./components/ui.tsx";

type Tab = "applications" | "stats";
type View = "list" | "grid";

const DEFAULT_FILTERS: Filters = {
  profileCategory: "",
  status: "",
  interviewed: "",
  sort: "dateApplied_desc",
};

export function App() {
  const [profiles, setProfiles] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>("applications");
  const [view, setView] = useState<View>(() => (localStorage.getItem("jt.view") as View) || "list");
  const [groupByProfile, setGroupByProfile] = useState(() => localStorage.getItem("jt.group") === "1");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [selected, setSelected] = useState<Application | null>(null);
  const [statsKey, setStatsKey] = useState(0);

  const { items, loading, error, hasMore, loadMore, upsert, remove } = useApplications(filters);

  useEffect(() => {
    api.getProfiles().then((r) => {
      setProfiles(r.profiles);
      setStatuses(r.statuses);
    });
  }, []);

  useEffect(() => localStorage.setItem("jt.view", view), [view]);
  useEffect(() => localStorage.setItem("jt.group", groupByProfile ? "1" : "0"), [groupByProfile]);

  // Infinite scroll: observe a sentinel at the end of the list.
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || tab !== "applications") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore, tab]);

  const bumpStats = () => setStatsKey((k) => k + 1);

  function handleSaved(app: Application) {
    upsert(app);
    setShowForm(false);
    setEditing(null);
    if (selected && selected.id === app.id) setSelected(app);
    bumpStats();
  }

  function handleChanged(app: Application) {
    upsert(app);
    setSelected(app);
    bumpStats();
  }

  async function handleDelete(app: Application) {
    if (!confirm(`Delete application to ${app.companyName}? This cannot be undone.`)) return;
    await api.deleteApplication(app.id);
    remove(app.id);
    setSelected(null);
    bumpStats();
  }

  const activeFilterCount = useMemo(
    () => [filters.profileCategory, filters.status, filters.interviewed].filter(Boolean).length,
    [filters],
  );

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-6">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Job Application Tracker</h1>
          <p className="text-sm text-slate-500">Local-only · your data never leaves this machine</p>
        </div>
        <div className="flex items-center gap-2">
          <nav className="flex rounded-lg border border-slate-700 p-0.5">
            {(["applications", "stats"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1.5 text-sm capitalize transition ${
                  tab === t ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t === "stats" ? "Resume Performance" : "Applications"}
              </button>
            ))}
          </nav>
          <button
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
          >
            + Add Application
          </button>
        </div>
      </header>

      {tab === "stats" ? (
        <StatsView refreshKey={statsKey} />
      ) : (
        <>
          {/* Toolbar: filters, sort, grouping, view toggle */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <select
              className={`${inputCls} w-auto`}
              value={filters.profileCategory}
              onChange={(e) => setFilters((f) => ({ ...f, profileCategory: e.target.value }))}
            >
              <option value="">All profiles</option>
              {profiles.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              className={`${inputCls} w-auto`}
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              className={`${inputCls} w-auto`}
              value={filters.interviewed}
              onChange={(e) => setFilters((f) => ({ ...f, interviewed: e.target.value }))}
            >
              <option value="">Interviewed: any</option>
              <option value="true">Interviewed: yes</option>
              <option value="false">Interviewed: no</option>
            </select>

            <select
              className={`${inputCls} w-auto`}
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortKey }))}
            >
              <option value="dateApplied_desc">Newest applied</option>
              <option value="dateApplied_asc">Oldest applied</option>
              <option value="company_asc">Company A→Z</option>
              <option value="company_desc">Company Z→A</option>
            </select>

            {activeFilterCount > 0 && (
              <button
                onClick={() => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }))}
                className="rounded-md px-2 py-1 text-xs text-slate-400 hover:text-slate-200"
              >
                Clear filters
              </button>
            )}

            <div className="ml-auto flex items-center gap-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-400">
                <input
                  type="checkbox"
                  checked={groupByProfile}
                  onChange={(e) => setGroupByProfile(e.target.checked)}
                  className="accent-sky-500"
                />
                Group by profile
              </label>
              <div className="flex rounded-lg border border-slate-700 p-0.5">
                {(["list", "grid"] as View[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`rounded-md px-3 py-1 text-sm capitalize transition ${
                      view === v ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          {error && (
            <p className="mb-4 rounded-md bg-rose-950/60 px-3 py-2 text-sm text-rose-300">{error}</p>
          )}

          {items.length === 0 && !loading ? (
            <div className="rounded-xl border border-dashed border-slate-700 py-16 text-center">
              <p className="text-slate-400">
                {activeFilterCount > 0
                  ? "No applications match your filters."
                  : "No applications yet. Add your first one to get started."}
              </p>
              {activeFilterCount === 0 && (
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
                >
                  + Add Application
                </button>
              )}
            </div>
          ) : (
            <Results items={items} view={view} groupByProfile={groupByProfile} onSelect={setSelected} />
          )}

          {/* Infinite scroll sentinel + loading / end states */}
          <div ref={sentinelRef} className="h-px" />
          {loading && <Spinner />}
          {!loading && !hasMore && items.length > 0 && (
            <p className="py-6 text-center text-xs text-slate-600">— end of list —</p>
          )}
        </>
      )}

      {/* Modals */}
      {showForm && (
        <ApplicationForm
          profiles={profiles}
          statuses={statuses}
          existing={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}

      {selected && !showForm && (
        <DetailPanel
          app={selected}
          onClose={() => setSelected(null)}
          onEdit={(app) => {
            setEditing(app);
            setShowForm(true);
          }}
          onChanged={handleChanged}
        />
      )}

      {/* Delete affordance inside detail (kept here for global confirm) */}
      {selected && !showForm && (
        <button
          onClick={() => handleDelete(selected)}
          className="fixed bottom-4 left-4 z-40 rounded-md bg-rose-900/80 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-800"
        >
          Delete this application
        </button>
      )}
    </div>
  );
}
