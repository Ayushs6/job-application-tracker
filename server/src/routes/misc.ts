import { Router } from "express";
import { PROFILE_CATEGORIES } from "../constants/profiles.ts";
import { STATUSES } from "../constants/status.ts";
import { resumePerformance } from "../repo/stats.ts";

export const miscRouter = Router();

// GET /api/profiles — returns the profile category list (§7)
miscRouter.get("/profiles", (_req, res) => {
  res.json({ profiles: PROFILE_CATEGORIES, statuses: STATUSES });
});

// GET /api/stats/resume-performance — interview rate by resume/profile (§7)
miscRouter.get("/stats/resume-performance", (_req, res) => {
  res.json(resumePerformance());
});
