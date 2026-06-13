import { useCallback, useEffect, useRef, useState } from "react";
import type { Application, Filters } from "../types.ts";
import { api } from "../api/client.ts";

const PAGE_SIZE = 12;

export function useApplications(filters: Filters) {
  const [items, setItems] = useState<Application[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guard against overlapping/stale fetches when filters change rapidly.
  const reqId = useRef(0);

  const fetchPage = useCallback(
    async (reset: boolean) => {
      const myReq = reset ? ++reqId.current : reqId.current;
      setLoading(true);
      setError(null);
      try {
        const res = await api.listApplications({
          ...filters,
          limit: PAGE_SIZE,
          cursor: reset ? null : cursor,
        });
        if (myReq !== reqId.current) return; // stale
        setItems((prev) => (reset ? res.items : [...prev, ...res.items]));
        setCursor(res.nextCursor);
        setHasMore(res.hasMore);
      } catch (err) {
        if (myReq !== reqId.current) return;
        setError(err instanceof Error ? err.message : "Failed to load");
        setHasMore(false);
      } finally {
        if (myReq === reqId.current) setLoading(false);
      }
    },
    // cursor intentionally excluded: loadMore reads latest via closure refresh below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters, cursor],
  );

  // Reset and load first page whenever filters change.
  useEffect(() => {
    reqId.current++;
    setItems([]);
    setCursor(null);
    setHasMore(true);
    const myReq = reqId.current;
    setLoading(true);
    setError(null);
    api
      .listApplications({ ...filters, limit: PAGE_SIZE, cursor: null })
      .then((res) => {
        if (myReq !== reqId.current) return;
        setItems(res.items);
        setCursor(res.nextCursor);
        setHasMore(res.hasMore);
      })
      .catch((err) => {
        if (myReq !== reqId.current) return;
        setError(err instanceof Error ? err.message : "Failed to load");
        setHasMore(false);
      })
      .finally(() => {
        if (myReq === reqId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.profileCategory, filters.status, filters.interviewed, filters.sort]);

  const loadMore = useCallback(() => {
    if (loading || !hasMore || !cursor) return;
    fetchPage(false);
  }, [loading, hasMore, cursor, fetchPage]);

  // Local mutations so the UI stays in sync without a full refetch.
  const upsert = useCallback((app: Application) => {
    setItems((prev) => {
      const idx = prev.findIndex((a) => a.id === app.id);
      if (idx === -1) return [app, ...prev];
      const copy = [...prev];
      copy[idx] = app;
      return copy;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return { items, loading, error, hasMore, loadMore, upsert, remove };
}
