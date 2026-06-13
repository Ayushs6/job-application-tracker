import { randomUUID } from "node:crypto";
import { db } from "../db.ts";
import type { FollowUp } from "../types.ts";

export function listFollowUps(applicationId: string): FollowUp[] {
  return db
    .prepare(
      "SELECT id, applicationId, date, subjectLineUsed, note, createdAt FROM followups WHERE applicationId = ? ORDER BY date DESC, seq DESC",
    )
    .all(applicationId) as unknown as FollowUp[];
}

export interface CreateFollowUpInput {
  date?: string;
  subjectLineUsed: string;
  note?: string | null;
}

export function createFollowUp(
  applicationId: string,
  input: CreateFollowUpInput,
): FollowUp {
  const id = randomUUID();
  const now = new Date().toISOString();
  const date = input.date || now.slice(0, 10);

  db.prepare(
    `INSERT INTO followups (id, applicationId, date, subjectLineUsed, note, createdAt)
     VALUES (?,?,?,?,?,?)`,
  ).run(id, applicationId, date, input.subjectLineUsed, input.note ?? null, now);

  return db
    .prepare(
      "SELECT id, applicationId, date, subjectLineUsed, note, createdAt FROM followups WHERE id = ?",
    )
    .get(id) as unknown as FollowUp;
}
