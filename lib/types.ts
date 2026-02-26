export type NextStep =
  | 'Schedule Interview'
  | 'Send Assessment'
  | 'Offer Extended'
  | 'On Hold';

export interface Candidate {
  id: string;
  name: string;
  title: string;
  yearsOfExperience: number;
  summary: string;
  techStack: string[];
  companies: string[];
  detailedExperience: string;
  education: string;
  lookingFor: string;
  status: 'pending' | 'approved' | 'rejected';
  nextStep?: NextStep;
  uploadedAt: string;
  role?: string;
}

export interface ParsedResumeData {
  name: string;
  title: string;
  yearsOfExperience: number;
  summary: string;
  techStack: string[];
  companies: string[];
  detailedExperience: string;
  education: string;
  lookingFor: string;
}

export interface ProcessResumeResponse {
  success: boolean;
  candidate?: Candidate;
  error?: string;
}
