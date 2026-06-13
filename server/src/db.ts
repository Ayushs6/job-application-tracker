import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Single local SQLite file under server/data (gitignored). Persists across restarts.
export const DATA_DIR = join(__dirname, "..", "data");
export const RESUMES_DIR = join(__dirname, "..", "resumes");
mkdirSync(DATA_DIR, { recursive: true });
mkdirSync(RESUMES_DIR, { recursive: true });

const DB_PATH = process.env.DB_PATH || join(DATA_DIR, "tracker.db");

export const db = new DatabaseSync(DB_PATH);

// Pragmas: enforce FKs, better concurrency/durability for a local app.
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// Schema (§3). `seq` is an internal autoincrement key used for stable keyset
// (cursor) pagination; `id` is the public UUID.
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    seq                INTEGER PRIMARY KEY AUTOINCREMENT,
    id                 TEXT NOT NULL UNIQUE,
    companyName        TEXT NOT NULL,
    jobRole            TEXT NOT NULL DEFAULT '',
    profileCategory    TEXT NOT NULL,
    companyRoleName    TEXT NOT NULL DEFAULT '',
    jobPostingUrl      TEXT NOT NULL DEFAULT '',
    jobDescriptionLink TEXT NOT NULL DEFAULT '',
    resumeFileName     TEXT NOT NULL,
    resumePath         TEXT NOT NULL DEFAULT '',
    dateApplied        TEXT NOT NULL,
    status             TEXT NOT NULL DEFAULT 'Applied',
    interviewed        INTEGER NOT NULL DEFAULT 0,
    dateInterviewed    TEXT,
    pointOfContact     TEXT,
    contactEmail       TEXT,
    notes              TEXT,
    createdAt          TEXT NOT NULL,
    updatedAt          TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS followups (
    seq             INTEGER PRIMARY KEY AUTOINCREMENT,
    id              TEXT NOT NULL UNIQUE,
    applicationId   TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    date            TEXT NOT NULL,
    subjectLineUsed TEXT NOT NULL,
    note            TEXT,
    createdAt       TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_app_profile ON applications(profileCategory);
  CREATE INDEX IF NOT EXISTS idx_app_status  ON applications(status);
  CREATE INDEX IF NOT EXISTS idx_app_dateApplied ON applications(dateApplied);
  CREATE INDEX IF NOT EXISTS idx_followups_app ON followups(applicationId);
`);
