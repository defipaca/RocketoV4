export type Role = 'community' | 'startup_unverified' | 'startup_verified' | 'admin';

export type TaskType = 'visit' | 'signup' | 'use_feature' | 'ugc' | 'share' | 'referral' | 'custom';

export type ProofType = 'screenshot' | 'link' | 'text';

export type CampaignStatus = 'draft' | 'published' | 'closed';

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export type StartupStatus = 'pending' | 'verified' | 'rejected';

export interface User {
  id: string;
  email: string;
  role: Role;
  createdAt: Date;
}

export interface Session {
  user: User;
  accessToken: string;
}