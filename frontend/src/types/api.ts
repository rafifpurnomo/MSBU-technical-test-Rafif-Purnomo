export type RequirementType = "must" | "nice";

export type RequirementVerdict = "met" | "partial" | "not_met";

export type ApplicationStatus = "new" | "shortlisted" | "rejected";

export type AnalysisStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export interface JobRequirement {
  id: number;
  jobsId: number;
  description: string;
  type: RequirementType;
}

export interface Job {
  jobsId: number;
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  requirements: JobRequirement[];
}

export interface CandidateProfile {
  name: string;
  email: string;
  experience: string;
  skills: string[];
  education: string;
}

export interface RequirementAnalysis {
  requirement: string;
  type: RequirementType;
  verdict: RequirementVerdict;
  evidence: string;
  reason: string;
}

export interface AppliedJob {
  jobTitle: string | null;
  jobDescription: string | null;
}

/** Safe confirmation returned to the candidate after submitting an application. */
export interface CandidateApplicationConfirmation {
  id: number;
  jobsId: number;
  name: string;
  email: string;
  status: ApplicationStatus;
  createdAt: string;
}

/** Summary row returned by GET /api/applications for the HR interface. */
export interface ApplicationSummary {
  id: number;
  jobsId: number;
  name: string;
  email: string;
  status: ApplicationStatus;
  analysisStatus: AnalysisStatus;
  createdAt: string;
  appliedJob: AppliedJob | null;
  score: number | null;
}

/** Candidate-safe fields used by POST /api/applications/search. */
export interface CandidateApplicationStatus {
  id: number;
  jobsId: number;
  jobTitle: string | null;
  name: string;
  email: string;
  status: ApplicationStatus;
  createdAt: string;
}

/** Detail returned by GET /api/applications/:id for the HR interface. */
export interface ApplicationDetail {
  id: number;
  jobsId: number;
  appliedJob: AppliedJob | null;
  name: string;
  email: string;
  status: ApplicationStatus;
  analysisStatus: AnalysisStatus;
  createdAt: string;
  profile: CandidateProfile | null;
  summary: string | null;
  score: number | null;
  requirements: RequirementAnalysis[] | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface RetryAnalysisResult {
  applicationId: number;
  jobsId: number;
  analysisStatus: "completed";
  analysis: {
    id: number;
    applicationId: number;
    profile: CandidateProfile;
    summary: string;
    score: number;
    requirements: RequirementAnalysis[];
    createdAt: string;
  };
}
