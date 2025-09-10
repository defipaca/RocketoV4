export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  cashValueCents?: number;
  imageUrl?: string;
  isActive: boolean;
  stockQuantity?: number;
  createdAt: Date;
}

export interface CreateRewardInput {
  title: string;
  description: string;
  pointsCost: number;
  cashValueCents?: number;
  imageUrl?: string;
  stockQuantity?: number;
}

export interface Rewards {
  createReward(input: CreateRewardInput): Promise<Reward>;
  updateReward(id: string, updates: Partial<Reward>): Promise<Reward>;
  deleteReward(id: string): Promise<void>;
  listRewards(activeOnly?: boolean): Promise<Reward[]>;
  getReward(id: string): Promise<Reward | null>;
}