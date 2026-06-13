import type { ProfileCategory } from "./constants/profiles.ts";
import type { Status } from "./constants/status.ts";

export interface Application {
  id: string;
  companyName: string;
  jobRole: string;
  profileCategory: ProfileCategory;
  companyRoleName: string;
  jobPostingUrl: string;
  jobDescriptionLink: string;
  resumeFileName: string;
  resumePath: string;
  dateApplied: string; // YYYY-MM-DD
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
