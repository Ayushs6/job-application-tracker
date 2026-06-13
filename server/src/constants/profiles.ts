// Fixed, normalized profile categories (§4). companyRoleName is free-text and
// maps to exactly one of these for consistent grouping/sorting in the UI.
export const PROFILE_CATEGORIES = [
  "Forward Deployed Engineer",
  "Data Analyst",
  "Data Scientist",
  "Data Engineer",
  "ML Engineer",
  "AI Engineer",
  "MLOps Engineer",
  "Applied Scientist",
  "Research Engineer / Research Scientist",
  "Analytics Engineer",
  "Business Intelligence Analyst",
  "Software Engineer (General)",
  "Software Engineer (Backend)",
  "Software Engineer (Frontend)",
  "Software Engineer (Full Stack)",
  "Computer Vision Engineer",
  "NLP Engineer",
  "Deep Learning Engineer",
  "Solutions Engineer / Solutions Architect",
  "Sales Engineer",
  "Product Manager (Technical / AI)",
  "Quantitative Analyst / Quant Researcher",
  "Platform Engineer",
  "DevOps Engineer",
  "Other",
] as const;

export type ProfileCategory = (typeof PROFILE_CATEGORIES)[number];

export function isProfileCategory(value: unknown): value is ProfileCategory {
  return typeof value === "string" && (PROFILE_CATEGORIES as readonly string[]).includes(value);
}
