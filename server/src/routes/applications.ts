import { Router } from "express";
import {
  listApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  isValidProfile,
  type SortKey,
} from "../repo/applications.ts";
import { listFollowUps, createFollowUp } from "../repo/followups.ts";
import { isStatus } from "../constants/status.ts";

export const applicationsRouter = Router();

const VALID_SORTS: SortKey[] = [
  "dateApplied_desc",
  "dateApplied_asc",
  "company_asc",
  "company_desc",
  "createdAt_desc",
];

// GET /api/applications  — cursor pagination + filtering (§7)
applicationsRouter.get("/", (req, res) => {
  const { profileCategory, status, interviewed, cursor, limit, sort } = req.query;

  let interviewedFilter: boolean | undefined;
  if (interviewed === "true") interviewedFilter = true;
  else if (interviewed === "false") interviewedFilter = false;

  const sortKey =
    typeof sort === "string" && VALID_SORTS.includes(sort as SortKey)
      ? (sort as SortKey)
      : undefined;

  const result = listApplications({
    profileCategory: typeof profileCategory === "string" ? profileCategory : undefined,
    status: typeof status === "string" ? status : undefined,
    interviewed: interviewedFilter,
    cursor: typeof cursor === "string" ? cursor : undefined,
    limit: typeof limit === "string" ? parseInt(limit, 10) || undefined : undefined,
    sort: sortKey,
  });

  res.json(result);
});

// GET /api/applications/:id
applicationsRouter.get("/:id", (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found" });
  res.json(app);
});

// POST /api/applications — auto-generates resumeFileName (§7)
applicationsRouter.post("/", (req, res) => {
  const body = req.body ?? {};
  if (!body.companyName || typeof body.companyName !== "string") {
    return res.status(400).json({ error: "companyName is required" });
  }
  if (!isValidProfile(body.profileCategory)) {
    return res.status(400).json({ error: "profileCategory must be one of the seeded categories" });
  }
  if (body.status !== undefined && !isStatus(body.status)) {
    return res.status(400).json({ error: "invalid status" });
  }

  const app = createApplication(body);
  res.status(201).json(app);
});

// PATCH /api/applications/:id — status / field updates (§7)
applicationsRouter.patch("/:id", (req, res) => {
  const body = req.body ?? {};
  if (body.profileCategory !== undefined && !isValidProfile(body.profileCategory)) {
    return res.status(400).json({ error: "invalid profileCategory" });
  }
  if (body.status !== undefined && !isStatus(body.status)) {
    return res.status(400).json({ error: "invalid status" });
  }

  const updated = updateApplication(req.params.id, body);
  if (!updated) return res.status(404).json({ error: "Application not found" });
  res.json(updated);
});

// DELETE /api/applications/:id
applicationsRouter.delete("/:id", (req, res) => {
  const ok = deleteApplication(req.params.id);
  if (!ok) return res.status(404).json({ error: "Application not found" });
  res.status(204).end();
});

// GET /api/applications/:id/followups
applicationsRouter.get("/:id/followups", (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found" });
  res.json(listFollowUps(req.params.id));
});

// POST /api/applications/:id/followups
applicationsRouter.post("/:id/followups", (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found" });

  const body = req.body ?? {};
  if (!body.subjectLineUsed || typeof body.subjectLineUsed !== "string") {
    return res.status(400).json({ error: "subjectLineUsed is required" });
  }
  const followup = createFollowUp(req.params.id, body);
  res.status(201).json(followup);
});
