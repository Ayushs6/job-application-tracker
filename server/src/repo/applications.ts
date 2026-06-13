import { randomUUID } from "node:crypto";
import { db } from "../db.ts";
import type { Application } from "../types.ts";
import {
  isProfileCategory,
  type ProfileCategory,
} from "../constants/profiles.ts";
import {
  isStatus,
  statusImpliesInterviewed,
  type Status,
} from "../constants/status.ts";
import { generateResumeFileName } from "../lib/resumeFilename.ts";

// Value types accepted as bound SQL parameters by node:sqlite.
type SqlValue = string | number | bigint | null | Uint8Array;

// ----- row <-> domain mapping ---------------------------------------------

interface Row {
  seq: number;
  interviewed: number;
  [key: string]: unknown;
}

function rowToApp(row: Row): Application {
  const { seq, ...rest } = row;
  return {
    ...(rest as unknown as Application),
    interviewed: row.interviewed === 1,
  };
}

// ----- list / pagination ---------------------------------------------------

export type SortKey =
  | "dateApplied_desc"
  | "dateApplied_asc"
  | "company_asc"
  | "company_desc"
  | "createdAt_desc";

const SORT_CONFIG: Record<
  SortKey,
  { column: string; dir: "ASC" | "DESC"; collate?: string }
> = {
  dateApplied_desc: { column: "dateApplied", dir: "DESC" },
  dateApplied_asc: { column: "dateApplied", dir: "ASC" },
  company_asc: { column: "companyName", dir: "ASC", collate: "NOCASE" },
  company_desc: { column: "companyName", dir: "DESC", collate: "NOCASE" },
  createdAt_desc: { column: "createdAt", dir: "DESC" },
};

export interface ListParams {
  profileCategory?: string;
  status?: string;
  interviewed?: boolean;
  sort?: SortKey;
  limit?: number;
  cursor?: string | null;
}

export interface ListResult {
  items: Application[];
  nextCursor: string | null;
  hasMore: boolean;
}

interface CursorPayload {
  v: string | number;
  s: number;
}

function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodeCursor(cursor: string): CursorPayload | null {
  try {
    const parsed = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8"),
    );
    if (parsed && (typeof parsed.v === "string" || typeof parsed.v === "number") && typeof parsed.s === "number") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function listApplications(params: ListParams): ListResult {
  const sortKey: SortKey = params.sort ?? "dateApplied_desc";
  const sort = SORT_CONFIG[sortKey] ?? SORT_CONFIG.dateApplied_desc;
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);

  const where: string[] = [];
  const args: SqlValue[] = [];

  if (params.profileCategory) {
    where.push("profileCategory = ?");
    args.push(params.profileCategory);
  }
  if (params.status) {
    where.push("status = ?");
    args.push(params.status);
  }
  if (typeof params.interviewed === "boolean") {
    where.push("interviewed = ?");
    args.push(params.interviewed ? 1 : 0);
  }

  // Keyset (cursor) pagination on (sortColumn, seq) with matching direction.
  const col = sort.collate ? `${sort.column} COLLATE ${sort.collate}` : sort.column;
  const cmp = sort.dir === "ASC" ? ">" : "<";

  if (params.cursor) {
    const c = decodeCursor(params.cursor);
    if (c) {
      where.push(`(${col} ${cmp} ? OR (${col} = ? AND seq ${cmp} ?))`);
      args.push(c.v, c.v, c.s);
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orderSql = `ORDER BY ${col} ${sort.dir}, seq ${sort.dir}`;

  // Fetch one extra row to detect "hasMore".
  const sql = `SELECT * FROM applications ${whereSql} ${orderSql} LIMIT ?`;
  const rows = db.prepare(sql).all(...args, limit + 1) as unknown as Row[];

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const items = page.map(rowToApp);

  let nextCursor: string | null = null;
  if (hasMore && page.length > 0) {
    const last = page[page.length - 1];
    nextCursor = encodeCursor({
      v: last[sort.column] as string | number,
      s: last.seq,
    });
  }

  return { items, nextCursor, hasMore };
}

export function getApplication(id: string): Application | null {
  const row = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(id) as Row | undefined;
  return row ? rowToApp(row) : null;
}

// ----- create / update / delete -------------------------------------------

export interface CreateInput {
  companyName: string;
  jobRole?: string;
  profileCategory: ProfileCategory;
  companyRoleName?: string;
  jobPostingUrl?: string;
  jobDescriptionLink?: string;
  resumePath?: string;
  dateApplied?: string;
  status?: Status;
  dateInterviewed?: string | null;
  pointOfContact?: string | null;
  contactEmail?: string | null;
  notes?: string | null;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function createApplication(input: CreateInput): Application {
  const id = randomUUID();
  const now = new Date().toISOString();
  const dateApplied = input.dateApplied || todayIso();
  const status: Status = input.status && isStatus(input.status) ? input.status : "Applied";
  const interviewed = statusImpliesInterviewed(status);

  // Auto-generate the resume filename on create (§5, §7).
  const resumeFileName = generateResumeFileName(
    input.companyName,
    input.profileCategory,
    dateApplied,
  );

  let dateInterviewed = input.dateInterviewed ?? null;
  if (interviewed && !dateInterviewed) dateInterviewed = dateApplied;

  db.prepare(
    `INSERT INTO applications (
      id, companyName, jobRole, profileCategory, companyRoleName,
      jobPostingUrl, jobDescriptionLink, resumeFileName, resumePath,
      dateApplied, status, interviewed, dateInterviewed,
      pointOfContact, contactEmail, notes, createdAt, updatedAt
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(
    id,
    input.companyName,
    input.jobRole ?? "",
    input.profileCategory,
    input.companyRoleName ?? "",
    input.jobPostingUrl ?? "",
    input.jobDescriptionLink ?? "",
    resumeFileName,
    input.resumePath ?? "",
    dateApplied,
    status,
    interviewed ? 1 : 0,
    dateInterviewed,
    input.pointOfContact ?? null,
    input.contactEmail ?? null,
    input.notes ?? null,
    now,
    now,
  );

  return getApplication(id)!;
}

const UPDATABLE_FIELDS = [
  "companyName",
  "jobRole",
  "profileCategory",
  "companyRoleName",
  "jobPostingUrl",
  "jobDescriptionLink",
  "resumePath",
  "dateApplied",
  "status",
  "dateInterviewed",
  "pointOfContact",
  "contactEmail",
  "notes",
] as const;

export type UpdateInput = Partial<Record<(typeof UPDATABLE_FIELDS)[number], unknown>> & {
  interviewed?: boolean;
  regenerateResumeFileName?: boolean;
};

export function updateApplication(id: string, input: UpdateInput): Application | null {
  const existing = getApplication(id);
  if (!existing) return null;

  const sets: string[] = [];
  const args: SqlValue[] = [];

  for (const field of UPDATABLE_FIELDS) {
    if (field in input && input[field] !== undefined) {
      sets.push(`${field} = ?`);
      args.push(input[field] as SqlValue);
    }
  }

  // Status change drives the interviewed flag + dateInterviewed prompt (§6).
  const newStatus =
    typeof input.status === "string" && isStatus(input.status)
      ? input.status
      : existing.status;

  let interviewed: boolean = existing.interviewed;
  if (typeof input.interviewed === "boolean") {
    interviewed = input.interviewed;
  }
  if (typeof input.status === "string") {
    if (statusImpliesInterviewed(newStatus)) interviewed = true;
  }
  sets.push("interviewed = ?");
  args.push(interviewed ? 1 : 0);

  // If we just became interviewed and no date is set, default it.
  if (interviewed && !existing.dateInterviewed && input.dateInterviewed == null) {
    sets.push("dateInterviewed = ?");
    args.push(existing.dateApplied);
  }

  // Optionally regenerate the resume filename if company/profile/date changed.
  if (
    input.regenerateResumeFileName ||
    "companyName" in input ||
    "profileCategory" in input ||
    "dateApplied" in input
  ) {
    const company = (input.companyName as string) ?? existing.companyName;
    const profile = (input.profileCategory as string) ?? existing.profileCategory;
    const date = (input.dateApplied as string) ?? existing.dateApplied;
    sets.push("resumeFileName = ?");
    args.push(generateResumeFileName(company, profile, date));
  }

  sets.push("updatedAt = ?");
  args.push(new Date().toISOString());

  args.push(id);
  db.prepare(`UPDATE applications SET ${sets.join(", ")} WHERE id = ?`).run(...args);

  return getApplication(id);
}

export function deleteApplication(id: string): boolean {
  const result = db.prepare("DELETE FROM applications WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function isValidProfile(value: unknown): value is ProfileCategory {
  return isProfileCategory(value);
}
