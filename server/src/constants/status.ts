// Status pipeline (§6).
// Applied → Screening → Interview Scheduled → Interviewed → Offer
//   terminal: Rejected / Ghosted / Withdrawn
export const STATUSES = [
  "Applied",
  "Screening",
  "Interview Scheduled",
  "Interviewed",
  "Offer",
  "Rejected",
  "Ghosted",
  "Withdrawn",
] as const;

export type Status = (typeof STATUSES)[number];

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}

// Statuses that imply the candidate was interviewed (drives `interviewed` flag, §6).
export const INTERVIEWED_STATUSES: readonly Status[] = ["Interviewed", "Offer"];

export function statusImpliesInterviewed(status: Status): boolean {
  return INTERVIEWED_STATUSES.includes(status);
}
