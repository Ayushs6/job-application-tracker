// Seeds a handful of sample applications + follow-ups so the UI has data to
// show on first run. Profile categories themselves are a fixed enum (§4), not a
// table, so "seeding categories" means they're always available via /api/profiles.
import { db } from "./db.ts";
import { createApplication, updateApplication } from "./repo/applications.ts";
import { createFollowUp } from "./repo/followups.ts";
import type { ProfileCategory } from "./constants/profiles.ts";
import type { Status } from "./constants/status.ts";

const existing = db.prepare("SELECT COUNT(*) AS c FROM applications").get() as { c: number };
if (existing.c > 0) {
  console.log(`[seed] applications already present (${existing.c}); skipping. Pass --force to reseed.`);
  if (!process.argv.includes("--force")) process.exit(0);
}

if (process.argv.includes("--force")) {
  db.exec("DELETE FROM followups; DELETE FROM applications;");
  console.log("[seed] cleared existing data (--force)");
}

interface SeedApp {
  companyName: string;
  jobRole: string;
  profileCategory: ProfileCategory;
  companyRoleName: string;
  jobPostingUrl: string;
  dateApplied: string;
  status: Status;
  pointOfContact?: string;
  contactEmail?: string;
  notes?: string;
}

const samples: SeedApp[] = [
  {
    companyName: "OpenAI",
    jobRole: "Forward Deployed Engineer",
    profileCategory: "Forward Deployed Engineer",
    companyRoleName: "Forward Deployed Engineer, Enterprise",
    jobPostingUrl: "https://openai.com/careers/forward-deployed-engineer",
    dateApplied: "2026-06-01",
    status: "Interviewed",
    pointOfContact: "Jamie Lee",
    contactEmail: "jamie.lee@example.com",
    notes: "Referred by a friend on the FDE team.",
  },
  {
    companyName: "Anthropic",
    jobRole: "Applied AI Engineer",
    profileCategory: "AI Engineer",
    companyRoleName: "Member of Technical Staff, Applied AI",
    jobPostingUrl: "https://www.anthropic.com/careers",
    dateApplied: "2026-06-05",
    status: "Screening",
  },
  {
    companyName: "Databricks",
    jobRole: "Machine Learning Engineer",
    profileCategory: "ML Engineer",
    companyRoleName: "ML Engineer II",
    jobPostingUrl: "https://databricks.com/careers",
    dateApplied: "2026-05-20",
    status: "Offer",
    notes: "Strong loop. Negotiating.",
  },
  {
    companyName: "Stripe",
    jobRole: "Data Scientist",
    profileCategory: "Data Scientist",
    companyRoleName: "Data Scientist, Risk",
    jobPostingUrl: "https://stripe.com/jobs",
    dateApplied: "2026-05-28",
    status: "Rejected",
  },
  {
    companyName: "Notion",
    jobRole: "Full Stack Engineer",
    profileCategory: "Software Engineer (Full Stack)",
    companyRoleName: "Software Engineer, Product",
    jobPostingUrl: "https://www.notion.so/careers",
    dateApplied: "2026-06-08",
    status: "Applied",
  },
  {
    companyName: "Scale AI",
    jobRole: "Research Engineer",
    profileCategory: "Research Engineer / Research Scientist",
    companyRoleName: "Research Engineer, Generative AI",
    jobPostingUrl: "https://scale.com/careers",
    dateApplied: "2026-06-10",
    status: "Interview Scheduled",
    pointOfContact: "Priya N.",
    contactEmail: "priya@example.com",
  },
  {
    companyName: "Ramp",
    jobRole: "Analytics Engineer",
    profileCategory: "Analytics Engineer",
    companyRoleName: "Analytics Engineer",
    jobPostingUrl: "https://ramp.com/careers",
    dateApplied: "2026-06-11",
    status: "Ghosted",
  },
];

for (const s of samples) {
  const app = createApplication(s);
  // For one of them, log a couple of follow-ups.
  if (s.companyName === "Anthropic") {
    createFollowUp(app.id, {
      date: "2026-06-09",
      subjectLineUsed: "AI Engineer — portfolio of shipped LLM features",
      note: "Attached resume again with a fresh subject line.",
    });
  }
  if (s.companyName === "Scale AI") {
    createFollowUp(app.id, {
      date: "2026-06-12",
      subjectLineUsed: "Research Engineer — recent CV/NLP project writeups",
    });
    // ensure dateInterviewed example
    updateApplication(app.id, { status: "Interview Scheduled" });
  }
}

const count = db.prepare("SELECT COUNT(*) AS c FROM applications").get() as { c: number };
console.log(`[seed] done. ${count.c} applications in the database.`);
process.exit(0);
