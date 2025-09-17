import type { CampaignStatus, TaskType, ProofType } from './types';

export interface Campaign {
  id: string;
  startupId: string;
  title: string;
  summary: string;
  detailsMd: string;
  budgetPoints: number;
  status: CampaignStatus;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  closedAt?: Date;
  customRewardTitle?: string;
  customRewardDescription?: string;
  collectEmails: boolean;
  emailCollectionPurpose?: string;
}

export interface Task {
  id: string;
  campaignId: string;
  title: string;
  type: TaskType;
  instructionsMd: string;
  rewardPoints: number;
  maxCompletions: number;
  requiresProof: boolean;
  proofType?: ProofType;
  orderIndex: number;
  createdAt: Date;
  completionCount?: number; // Number of approved submissions
  remainingSlots?: number; // maxCompletions - completionCount
}

export interface CreateCampaignInput {
  startupId: string;
  title: string;
  summary: string;
  detailsMd: string;
  budgetPoints: number;
  customRewardTitle?: string;
  customRewardDescription?: string;
  collectEmails?: boolean;
  emailCollectionPurpose?: string;
}

export interface CreateTaskInput {
  title: string;
  type: TaskType;
  instructionsMd: string;
  rewardPoints: number;
  maxCompletions: number;
  requiresProof: boolean;
  proofType?: ProofType;
  orderIndex: number;
}

export interface CampaignListParams {
  q?: string;
  sort?: 'new' | 'reward';
  limit?: number;
  offset?: number;
}

export interface Campaigns {
  createCampaign(input: CreateCampaignInput): Promise<Campaign>;
  addTask(campaignId: string, input: CreateTaskInput): Promise<Task>;
  publishCampaign(id: string): Promise<Campaign>;
  closeCampaign(id: string): Promise<Campaign>;
  listPublished(params?: CampaignListParams): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | null>;
  getCampaignTasks(campaignId: string): Promise<Task[]>;
  updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
}