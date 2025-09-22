import type { Referral, ReferralCode, ReferralStats, Referrals } from "@rocketo/domain";
import { supabase } from "./client";

export class SupabaseReferrals implements Referrals {
  async getUserReferralCode(userId: string): Promise<string> {
    try {
      console.log("🔗 Getting referral code for user:", userId);
      
      // Try to get existing referral code from database
      const { data: existingCode, error: fetchError } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("user_id", userId)
        .single();

      if (!fetchError && existingCode) {
        console.log("✅ Found existing referral code:", existingCode.code);
        return existingCode.code;
      }

      console.log("📝 No existing code found, creating new one...");

      // Get user profile for username-based code generation
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("username")
        .eq("user_id", userId)
        .single();

      console.log("👤 User profile for code generation:", profile);

      // Try to create referral code using database function
      const { data, error } = await supabase.rpc("create_user_referral_code", {
        p_user_id: userId,
        p_username: profile?.username || null,
      });

      if (!error && data) {
        console.log("✅ Created referral code via database function:", data);
        return data;
      }

      console.warn("⚠️ Database function failed, using fallback:", error?.message);
      
      // Fallback: Generate unique code locally
      const username = profile?.username || userId.split('_').pop() || userId.slice(-8);
      let baseCode = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
      
      // Ensure minimum length and add uniqueness
      if (baseCode.length < 3) {
        baseCode = `REF${userId.slice(-6).toUpperCase()}`;
      }
      
      // Add timestamp suffix for uniqueness
      const timestamp = Date.now().toString().slice(-3);
      const fallbackCode = `${baseCode}${timestamp}`;
      
      console.log("🔄 Generated unique fallback code:", fallbackCode);
      
      // Try to save the fallback code to database for persistence
      try {
        const { error: insertError } = await supabase
          .from("referral_codes")
          .insert({
            user_id: userId,
            code: fallbackCode,
            clicks: 0,
            successful_referrals: 0,
            total_rewards_earned: 0,
            is_active: true
          });
        
        if (!insertError) {
          console.log("✅ Fallback code saved to database:", fallbackCode);
        } else {
          console.warn("⚠️ Could not save fallback code:", insertError.message);
        }
      } catch (saveError) {
        console.warn("⚠️ Error saving fallback code:", saveError);
      }
      
      return fallbackCode;

    } catch (error) {
      console.error("❌ Error in getUserReferralCode:", error);
      
      // Final emergency fallback
      const emergencyCode = `REF${userId.slice(-6).toUpperCase()}`;
      console.warn("🆘 Using emergency fallback code:", emergencyCode);
      return emergencyCode;
    }
  }

  async getReferralStats(userId: string): Promise<ReferralStats> {
    try {
      const { data, error } = await supabase.rpc("get_user_referral_stats", {
        p_user_id: userId,
      });

      if (error) {
        console.error("Failed to get referral stats:", error);
        
        // Fallback: Create basic stats if database function doesn't exist
        if (error.message.includes("function") || error.message.includes("does not exist")) {
          console.warn("Using fallback referral stats - database migration needed");
          const fallbackCode = await this.getUserReferralCode(userId);
          return {
            referralCode: fallbackCode,
            clicks: 0,
            successfulReferrals: 0,
            totalReferrals: 0,
            totalPointsEarned: 0,
            codeActive: true,
          };
        }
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
      
      // Final fallback with basic code generation
      const fallbackCode = `USER${userId.slice(-6).toUpperCase()}`;
      console.warn("Using final fallback referral stats with code:", fallbackCode);
      return {
        referralCode: fallbackCode,
        clicks: 0,
        successfulReferrals: 0,
        totalReferrals: 0,
        totalPointsEarned: 0,
        codeActive: true,
      };
    }
  }

  async processReferralSignup(referredUserId: string, referralCode: string): Promise<Referral> {
    try {
      console.log("🔗 Processing referral signup:", { referredUserId, referralCode });

      const { data, error } = await supabase.rpc("process_referral_signup", {
        p_referred_user_id: referredUserId,
        p_referral_code: referralCode,
      });

      if (error || !data?.success) {
        console.error("Referral processing failed:", error || data?.error);
        
        // If it's a function error, try manual processing
        if (error?.message.includes("function") || error?.message.includes("does not exist")) {
          console.log("🔄 Trying manual referral processing...");
          return await this.manualProcessReferral(referredUserId, referralCode);
        }
        
        throw new Error(data?.error || "Failed to process referral");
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
      console.log("📊 Tracking click for referral code:", referralCode);
      
      const { data, error } = await supabase.rpc("track_referral_click", {
        p_referral_code: referralCode,
      });

      if (error) {
        console.error("❌ Failed to track referral click:", error);
        
        // Fallback: Try direct database update
        try {
          const { error: directError } = await supabase
            .from("referral_codes")
            .update({ 
              clicks: supabase.raw('clicks + 1'),
              updated_at: new Date().toISOString()
            })
            .eq("code", referralCode);
            
          if (!directError) {
            console.log("✅ Click tracked via direct update");
            return true;
          } else {
            console.warn("⚠️ Direct click tracking also failed:", directError.message);
          }
        } catch (directError) {
          console.warn("⚠️ Direct update error:", directError);
        }
        
        return false;
      }

      console.log("✅ Referral click tracked successfully:", referralCode);
      return data;
    } catch (error) {
      console.error("❌ Error tracking referral click:", error);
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

  // Admin functions for referral system statistics
  async getAdminReferralStats(): Promise<any> {
    try {
      const { data, error } = await supabase.rpc("get_admin_referral_stats");

      if (error) {
        console.error("❌ Failed to get admin referral stats:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("❌ Error getting admin referral stats:", error);
      return null;
    }
  }

  async getReferralSystemHealth(): Promise<any> {
    try {
      const { data, error } = await supabase.rpc("get_referral_system_health");

      if (error) {
        console.error("❌ Failed to get referral system health:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("❌ Error getting referral system health:", error);
      return null;
    }
  }

  // Manual referral processing when database functions aren't available
  private async manualProcessReferral(referredUserId: string, referralCode: string): Promise<Referral> {
    try {
      console.log("🔄 Manual referral processing:", { referredUserId, referralCode });
      
      // Find referrer by code
      const { data: referrerData, error: referrerError } = await supabase
        .from("referral_codes")
        .select("user_id")
        .eq("code", referralCode)
        .eq("is_active", true)
        .single();

      if (referrerError || !referrerData) {
        throw new Error("Invalid referral code");
      }

      const referrerId = referrerData.user_id;

      // Check if user was already referred
      const { data: existingReferral } = await supabase
        .from("referrals")
        .select("id")
        .eq("referred_user_id", referredUserId)
        .single();

      if (existingReferral) {
        throw new Error("User already referred");
      }

      // Create referral record manually
      const { data: newReferral, error: referralError } = await supabase
        .from("referrals")
        .insert({
          referrer_user_id: referrerId,
          referred_user_id: referredUserId,
          referral_code: referralCode,
          status: 'completed',
          referrer_reward_points: 500,
          referred_reward_points: 250,
          completed_at: new Date().toISOString(),
          rewarded_at: new Date().toISOString()
        })
        .select()
        .single();

      if (referralError) {
        throw new Error("Failed to create referral record");
      }

      // Credit points manually using existing wallet functions
      try {
        const { error: referrerCreditError } = await supabase.rpc("credit_points_safe", {
          p_user_id: referrerId,
          p_points: 500,
          p_description: `Referral bonus - New user referred: ${referredUserId}`,
          p_metadata: { referral_id: newReferral.id, type: 'referrer_reward' }
        });

        const { error: referredCreditError } = await supabase.rpc("credit_points_safe", {
          p_user_id: referredUserId,
          p_points: 250,
          p_description: `Welcome bonus - Referred by: ${referrerId}`,
          p_metadata: { referral_id: newReferral.id, type: 'referred_welcome' }
        });

        if (referrerCreditError) {
          console.warn("⚠️ Failed to credit referrer:", referrerCreditError);
        }
        if (referredCreditError) {
          console.warn("⚠️ Failed to credit referred user:", referredCreditError);
        }

        // Update referral code stats
        await supabase
          .from("referral_codes")
          .update({
            successful_referrals: supabase.raw('successful_referrals + 1'),
            total_rewards_earned: supabase.raw('total_rewards_earned + 500'),
            updated_at: new Date().toISOString()
          })
          .eq("user_id", referrerId);

      } catch (pointsError) {
        console.warn("⚠️ Points distribution failed:", pointsError);
      }

      console.log("✅ Manual referral processing completed");

      return {
        id: newReferral.id,
        referrerUserId: newReferral.referrer_user_id,
        referredUserId: newReferral.referred_user_id,
        referralCode: newReferral.referral_code,
        status: newReferral.status,
        referrerRewardPoints: newReferral.referrer_reward_points,
        referredRewardPoints: newReferral.referred_reward_points,
        completedAt: new Date(newReferral.completed_at),
        rewardedAt: new Date(newReferral.rewarded_at),
        createdAt: new Date(newReferral.created_at),
        updatedAt: new Date(newReferral.updated_at),
      };

    } catch (error) {
      console.error("❌ Manual referral processing failed:", error);
      throw error;
    }
  }
}

export const referralsService = new SupabaseReferrals();
