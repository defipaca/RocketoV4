import type { Role, StartupStatus } from "./types";

import type { VerifiedSocials } from "./missions";

export interface StartupProfile {
  id: string;
  ownerUserId: string;
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  industry?: string;
  status: StartupStatus;
  ownerEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  userId: string;
  role: Role;
  username?: string;
  avatarUrl?: string;
  ogBadge: boolean;
  verifiedSocials?: VerifiedSocials;
  email?: string;
  displayName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStartupProfileInput {
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  industry?: string;
}

export interface Profiles {
  requestStartupVerification(
    input: CreateStartupProfileInput,
    userId: string
  ): Promise<StartupProfile>;
  updateStartupProfile(
    id: string,
    input: CreateStartupProfileInput
  ): Promise<StartupProfile>;
  reviewStartup(
    id: string,
    decision: "verify" | "reject",
    note?: string,
    adminUserId?: string
  ): Promise<StartupProfile>;
  updateStartupStatus(
    id: string,
    status: "pending" | "verified" | "rejected",
    note?: string,
    adminUserId?: string
  ): Promise<StartupProfile>;
  getStartup(id: string): Promise<StartupProfile | null>;
  getStartupByOwner(userId: string): Promise<StartupProfile | null>;
  listPendingStartups(): Promise<StartupProfile[]>;
  listVerifiedStartups(): Promise<StartupProfile[]>;

  getUserProfile(userId: string): Promise<UserProfile | null>;
  updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>
  ): Promise<UserProfile>;
  grantOgBadge(userId: string): Promise<void>;
  updateUserEmail(userId: string, email: string, displayName?: string): Promise<void>;
  getUserEmailByClerkId(userId: string): Promise<string | null>;
  deleteStartupProfile(startupId: string, userId: string): Promise<void>;
}
