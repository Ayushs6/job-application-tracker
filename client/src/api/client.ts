import type {
  Application,
  FollowUp,
  ListResult,
  StatsResult,
  Filters,
} from "../types.ts";

const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface ListArgs extends Partial<Filters> {
  cursor?: string | null;
  limit?: number;
}

export const api = {
  listApplications(args: ListArgs): Promise<ListResult> {
    const params = new URLSearchParams();
    if (args.profileCategory) params.set("profileCategory", args.profileCategory);
    if (args.status) params.set("status", args.status);
    if (args.interviewed) params.set("interviewed", args.interviewed);
    if (args.sort) params.set("sort", args.sort);
    if (args.cursor) params.set("cursor", args.cursor);
    params.set("limit", String(args.limit ?? 20));
    return request<ListResult>(`/applications?${params.toString()}`);
  },

  getApplication(id: string): Promise<Application> {
    return request<Application>(`/applications/${id}`);
  },

  createApplication(data: Partial<Application>): Promise<Application> {
    return request<Application>(`/applications`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateApplication(id: string, data: Record<string, unknown>): Promise<Application> {
    return request<Application>(`/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteApplication(id: string): Promise<void> {
    return request<void>(`/applications/${id}`, { method: "DELETE" });
  },

  listFollowUps(id: string): Promise<FollowUp[]> {
    return request<FollowUp[]>(`/applications/${id}/followups`);
  },

  createFollowUp(
    id: string,
    data: { date?: string; subjectLineUsed: string; note?: string },
  ): Promise<FollowUp> {
    return request<FollowUp>(`/applications/${id}/followups`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getProfiles(): Promise<{ profiles: string[]; statuses: string[] }> {
    return request(`/profiles`);
  },

  getStats(): Promise<StatsResult> {
    return request<StatsResult>(`/stats/resume-performance`);
  },
};
