import { db } from "../db.ts";

export interface ProfilePerformance {
  profileCategory: string;
  total: number;
  interviewed: number;
  offers: number;
  interviewRate: number; // 0..1
}

export interface ResumePerformance {
  resumeFileName: string;
  companyName: string;
  profileCategory: string;
  total: number;
  interviewed: number;
  offers: number;
  interviewRate: number;
}

export interface StatsResult {
  overall: {
    total: number;
    interviewed: number;
    offers: number;
    interviewRate: number;
  };
  byProfile: ProfilePerformance[];
  byResume: ResumePerformance[];
}

export function resumePerformance(): StatsResult {
  const byProfile = db
    .prepare(
      `SELECT
         profileCategory,
         COUNT(*)                                        AS total,
         SUM(interviewed)                                AS interviewed,
         SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers
       FROM applications
       GROUP BY profileCategory
       ORDER BY total DESC, profileCategory ASC`,
    )
    .all() as Array<{ profileCategory: string; total: number; interviewed: number; offers: number }>;

  const byResume = db
    .prepare(
      `SELECT
         resumeFileName,
         companyName,
         profileCategory,
         COUNT(*)                                        AS total,
         SUM(interviewed)                                AS interviewed,
         SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers
       FROM applications
       GROUP BY resumeFileName
       ORDER BY interviewed DESC, total DESC`,
    )
    .all() as Array<{
    resumeFileName: string;
    companyName: string;
    profileCategory: string;
    total: number;
    interviewed: number;
    offers: number;
  }>;

  const overallRow = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(interviewed) AS interviewed,
         SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offers
       FROM applications`,
    )
    .get() as { total: number; interviewed: number | null; offers: number | null };

  const rate = (i: number, t: number) => (t > 0 ? i / t : 0);

  return {
    overall: {
      total: overallRow.total ?? 0,
      interviewed: overallRow.interviewed ?? 0,
      offers: overallRow.offers ?? 0,
      interviewRate: rate(overallRow.interviewed ?? 0, overallRow.total ?? 0),
    },
    byProfile: byProfile.map((r) => ({
      ...r,
      interviewed: r.interviewed ?? 0,
      offers: r.offers ?? 0,
      interviewRate: rate(r.interviewed ?? 0, r.total),
    })),
    byResume: byResume.map((r) => ({
      ...r,
      interviewed: r.interviewed ?? 0,
      offers: r.offers ?? 0,
      interviewRate: rate(r.interviewed ?? 0, r.total),
    })),
  };
}
