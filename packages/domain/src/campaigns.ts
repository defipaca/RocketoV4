import type { CampaignStatus, TaskType, ProofType } from './types';

export interface Campaign {
  id: string;
  startupId: string;
  title: string;
  summary: string;
  detailsMd: string;
  budgetPoints: number;
  status: CampaignStatus;
  distributionMethod: 'fcfs' | 'lottery' | 'equal';
  durationDays?: number; // Duration in days for lottery/equal distribution
  endDate?: Date; // Calculated end date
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
  distributionMethod?: 'fcfs' | 'lottery' | 'equal';
  durationDays?: number; // Duration in days for lottery/equal distribution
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

export interface QuestCompletionStatus {
  hasCompletedQuests: boolean;
  completedQuestsCount: number;
  totalQuestsAttempted: number;
  latestCompletionDate?: Date;
  questDetails: Array<{
    taskId: string;
    campaignTitle: string;
    startupName: string;
    rewardPoints: number;
    completedAt: Date;
    status: string;
  }>;
  canCreateCampaigns: boolean;
}

export interface CampaignEligibility {
  userId: string;
  userRole: string;
  questCompletion: QuestCompletionStatus;
  isEligible: boolean;
  requirementMessage: string;
}

export interface AvailableQuest {
  taskId: string;
  campaignId: string;
  title: string;
  campaignTitle: string;
  startupName: string;
  startupLogo?: string;
  rewardPoints: number;
  instructions: string;
  maxCompletions: number;
  requiresProof: boolean;
  proofType?: string;
  createdAt: Date;
}

export interface Campaigns {
  createCampaign(input: CreateCampaignInput): Promise<Campaign>;
  addTask(campaignId: string, input: CreateTaskInput): Promise<Task>;
  publishCampaign(id: string): Promise<Campaign>;
  closeCampaign(id: string): Promise<Campaign>;
  listPublished(params?: CampaignListParams): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | null>;
  getCampaignTasks(campaignId: string): Promise<Task[]>;
  getTaskCompletionCounts(taskIds: string[]): Promise<Record<string, number>>;
  getQuestStatistics(campaignId: string): Promise<{
    totalSlots: number;
    availableSlots: number;
    completedSlots: number;
    totalPointsAllocated: number;
    pointsDistributed: number;
    pointsRemaining: number;
    isQuestFull: boolean;
    completionRate: number;
  }>;
  updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
  checkQuestCompletion(userId: string): Promise<QuestCompletionStatus>;
  validateCampaignCreationEligibility(userId: string): Promise<CampaignEligibility>;
  getAvailableQuestsForNewUser(userId: string): Promise<AvailableQuest[]>;
}