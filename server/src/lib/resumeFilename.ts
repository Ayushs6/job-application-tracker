// Core feature (§5): deterministically generate the filename the user should
// save their local resume as.
//
//   Format: Resume_{CompanyName}_{ProfileCategory}_{YYYY-MM-DD}.pdf
//   Sanitize: replace spaces with underscores, strip special characters,
//             collapse repeated underscores.
//
// Example: "OpenAI" + "Forward Deployed Engineer" + 2026-06-13
//          -> Resume_OpenAI_Forward_Deployed_Engineer_2026-06-13.pdf

/** Sanitize one filename component: keep alphanumerics, turn runs of other
 *  characters into single underscores, trim leading/trailing underscores. */
export function sanitizeComponent(input: string): string {
  return String(input ?? "")
    .normalize("NFKD")               // split accented chars so we can drop diacritics
    .replace(/[̀-ͯ]/g, "") // strip combining diacritical marks
    .replace(/[^a-zA-Z0-9]+/g, "_")  // any non-alphanumeric run -> single underscore
    .replace(/_+/g, "_")             // collapse repeats (defensive)
    .replace(/^_+|_+$/g, "");        // trim edge underscores
}

/** Normalize a date input to a YYYY-MM-DD string (local calendar date). */
export function toIsoDate(date: Date | string): string {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) throw new Error("Invalid date");
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const str = String(date ?? "").trim();
  // Already a clean YYYY-MM-DD (optionally with a time component) — take the date part.
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  // Fall back to Date parsing for other formats.
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Invalid date: ${date}`);
  return toIsoDate(parsed);
}

export function generateResumeFileName(
  companyName: string,
  profileCategory: string,
  dateApplied: Date | string,
): string {
  const company = sanitizeComponent(companyName) || "Company";
  const profile = sanitizeComponent(profileCategory) || "Role";
  const iso = toIsoDate(dateApplied);
  return `Resume_${company}_${profile}_${iso}.pdf`;
}
