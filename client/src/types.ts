export interface Application {
  id: string;
  companyName: string;
  jobRole: string;
  profileCategory: string;
  companyRoleName: string;
  jobPostingUrl: string;
  jobDescriptionLink: string;
  resumeFileName: string;
  resumePath: string;
  dateApplied: string;
  status: Status;
  interviewed: boolean;
  dateInterviewed: string | null;
  pointOfContact: string | null;
  contactEmail: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FollowUp {
  id: string;
  applicationId: string;
  date: string;
  subjectLineUsed: string;
  note: string | null;
  createdAt: string;
}

export type Status =
  | "Applied"
  | "Screening"
  | "Interview Scheduled"
  | "Interviewed"
  | "Offer"
  | "Rejected"
  | "Ghosted"
  | "Withdrawn";

export interface ListResult {
  items: Application[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ResumeStat {
  resumeFileName: string;
  companyName: string;
  profileCategory: string;
  total: number;
  interviewed: number;
  offers: number;
  interviewRate: number;
}

export interface ProfileStat {
  profileCategory: string;
  total: number;
  interviewed: number;
  offers: number;
  interviewRate: number;
}

export interface StatsResult {
  overall: { total: number; interviewed: number; offers: number; interviewRate: number };
  byProfile: ProfileStat[];
  byResume: ResumeStat[];
}

export type SortKey =
  | "dateApplied_desc"
  | "dateApplied_asc"
  | "company_asc"
  | "company_desc";

export interface Filters {
  profileCategory: string;
  status: string;
  interviewed: string; // "", "true", "false"
  sort: SortKey;
}
