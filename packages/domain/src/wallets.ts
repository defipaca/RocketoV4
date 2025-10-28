export interface Wallet {
  userId: string;
  points: number;
  lifetimePoints: number;
  cashCents: number;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "credit" | "debit";
  points: number;
  cashCents?: number; // Optional cash amount in cents
  description: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Redemption {
  id: string;
  userId: string;
  rewardId: string;
  pointsCost: number;
  status: "pending" | "fulfilled" | "cancelled";
  createdAt: Date;
  fulfilledAt?: Date;
}

export interface Wallets {
  getWallet(userId: string): Promise<Wallet>;
  creditPoints(
    userId: string,
    points: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void>;
  debitPoints(
    userId: string,
    points: number,
    description: string
  ): Promise<void>;
  creditCash(
    userId: string,
    cashCents: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void>;
  debitCash(
    userId: string,
    cashCents: number,
    description: string
  ): Promise<void>;
  getTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  redeemReward(userId: string, rewardId: string): Promise<Redemption>;
  getRedemptions(userId: string): Promise<Redemption[]>;
}
