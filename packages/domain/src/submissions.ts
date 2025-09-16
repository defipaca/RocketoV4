import type { SubmissionStatus } from './types';

export interface Submission {
  id: string;
  taskId: string;
  userId: string;
  proofUrl?: string;
  proofText?: string;
  status: SubmissionStatus;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: Date;
  reviewedAt?: Date;
  participantEmail?: string;
}

export interface SubmitProofInput {
  url?: string;
  text?: string;
  email?: string;
}

export interface CampaignEmailCollection {
  id: string;
  campaignId: string;
  userId: string;
  email: string;
  submissionId: string;
  collectedAt: Date;
}

export interface Submissions {
  submitProof(taskId: string, proof: SubmitProofInput): Promise<Submission>;
  reviewSubmission(id: string, decision: 'approve' | 'reject', reason?: string): Promise<Submission>;
  getSubmission(id: string): Promise<Submission | null>;
  listSubmissions(params?: {
    taskId?: string;
    userId?: string;
    status?: SubmissionStatus;
    limit?: number;
    offset?: number;
  }): Promise<Submission[]>;
  getUserSubmissionForTask(userId: string, taskId: string): Promise<Submission | null>;
  getCollectedEmailsForCampaign(campaignId: string): Promise<CampaignEmailCollection[]>;
}