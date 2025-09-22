import type { Referral, ReferralCode, ReferralStats, Referrals } from "@rocketo/domain";
import { supabase } from "./client";

export class SupabaseReferrals implements Referrals {
  async getUserReferralCode(userId: string): Promise<string> {
    try {
      // Try to get existing referral code
      const { data: existingCode, error: fetchError } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("user_id", userId)
        .single();

      if (!fetchError && existingCode) {
        return existingCode.code;
      }

      // Create new referral code if none exists
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("username")
        .eq("user_id", userId)
        .single();

      const { data, error } = await supabase.rpc("create_user_referral_code", {
        p_user_id: userId,
        p_username: profile?.username || null,
      });

      if (error) {
        console.error("Failed to create referral code:", error);
        // Fallback: generate a simple code if database function doesn't exist
        if (error.message.includes("function") || error.message.includes("does not exist")) {
          const fallbackCode = `USER${userId.slice(-6).toUpperCase()}`;
          console.warn("Using fallback referral code:", fallbackCode);
          return fallbackCode;
        }
        throw new Error("Failed to create referral code");
      }

      return data;
    } catch (error) {
      console.error("Error getting referral code:", error);
      throw error;
    }
  }

  async getReferralStats(userId: string): Promise<ReferralStats> {
    try {
      const { data, error } = await supabase.rpc("get_user_referral_stats", {
        p_user_id: userId,
      });

      if (error) {
        console.error("Failed to get referral stats:", error);
        throw error;
      }

      return {
        referralCode: data.referral_code || "",
        clicks: data.clicks || 0,
        successfulReferrals: data.successful_referrals || 0,
        totalReferrals: data.total_referrals || 0,
        totalPointsEarned: data.total_points_earned || 0,
        codeActive: data.code_active || false,
      };
    } catch (error) {
      console.error("Error getting referral stats:", error);
      throw error;
    }
  }

  async processReferralSignup(referredUserId: string, referralCode: string): Promise<Referral> {
    try {
      console.log("🔗 Processing referral signup:", { referredUserId, referralCode });

      const { data, error } = await supabase.rpc("process_referral_signup", {
        p_referred_user_id: referredUserId,
        p_referral_code: referralCode,
      });

      if (error || !data.success) {
        console.error("Referral processing failed:", error || data.error);
        // Graceful fallback if database function doesn't exist yet
        if (error?.message.includes("function") || error?.message.includes("does not exist")) {
          console.warn("⚠️ Referral database not set up yet - signup will proceed without referral rewards");
          throw new Error("Referral system not available - please run database migration");
        }
        throw new Error(data.error || "Failed to process referral");
      }

      console.log("✅ Referral processed successfully:", data);

      // Return the created referral record
      const { data: referralRecord, error: fetchError } = await supabase
        .from("referrals")
        .select("*")
        .eq("referred_user_id", referredUserId)
        .eq("referral_code", referralCode)
        .single();

      if (fetchError || !referralRecord) {
        throw new Error("Failed to fetch created referral record");
      }

      return {
        id: referralRecord.id,
        referrerUserId: referralRecord.referrer_user_id,
        referredUserId: referralRecord.referred_user_id,
        referralCode: referralRecord.referral_code,
        status: referralRecord.status,
        referrerRewardPoints: referralRecord.referrer_reward_points,
        referredRewardPoints: referralRecord.referred_reward_points,
        completedAt: referralRecord.completed_at ? new Date(referralRecord.completed_at) : undefined,
        rewardedAt: referralRecord.rewarded_at ? new Date(referralRecord.rewarded_at) : undefined,
        createdAt: new Date(referralRecord.created_at),
        updatedAt: new Date(referralRecord.updated_at),
      };
    } catch (error) {
      console.error("Error processing referral signup:", error);
      throw error;
    }
  }

  async trackReferralClick(referralCode: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc("track_referral_click", {
        p_referral_code: referralCode,
      });

      if (error) {
        console.error("Failed to track referral click:", error);
        return false;
      }

      console.log("📊 Referral click tracked:", referralCode);
      return data;
    } catch (error) {
      console.error("Error tracking referral click:", error);
      return false;
    }
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    try {
      const { data, error } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to get user referrals:", error);
        throw error;
      }

      return (data || []).map((record) => ({
        id: record.id,
        referrerUserId: record.referrer_user_id,
        referredUserId: record.referred_user_id,
        referralCode: record.referral_code,
        status: record.status,
        referrerRewardPoints: record.referrer_reward_points,
        referredRewardPoints: record.referred_reward_points,
        completedAt: record.completed_at ? new Date(record.completed_at) : undefined,
        rewardedAt: record.rewarded_at ? new Date(record.rewarded_at) : undefined,
        createdAt: new Date(record.created_at),
        updatedAt: new Date(record.updated_at),
      }));
    } catch (error) {
      console.error("Error getting user referrals:", error);
      throw error;
    }
  }

  async validateReferralCode(code: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("code", code)
        .eq("is_active", true)
        .single();

      return !error && !!data;
    } catch (error) {
      return false;
    }
  }
}

export const referralsService = new SupabaseReferrals();
