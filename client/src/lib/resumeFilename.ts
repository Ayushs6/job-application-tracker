// Client-side mirror of the server's generator (§5) so the Add/Edit form can
// live-preview the filename before the application is created. The server
// remains the source of truth and regenerates on create/update.

export function sanitizeComponent(input: string): string {
  return String(input ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function toIsoDate(date: string): string {
  const str = String(date ?? "").trim();
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return "YYYY-MM-DD";
  const y = parsed.getFullYear();
  const mo = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${mo}-${d}`;
}

export function generateResumeFileName(
  companyName: string,
  profileCategory: string,
  dateApplied: string,
): string {
  const company = sanitizeComponent(companyName) || "Company";
  const profile = sanitizeComponent(profileCategory) || "Role";
  return `Resume_${company}_${profile}_${toIsoDate(dateApplied)}.pdf`;
}
