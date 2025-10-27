import { features } from "@rocketo/config";
import type {
  CreateStartupProfileInput,
  Profiles,
  StartupProfile,
  UserProfile,
} from "@rocketo/domain";
import { eventEmitter } from "@rocketo/services";
import { supabase, createAuthenticatedSupabaseClient } from "./client";

export class SupabaseProfiles implements Profiles {
  async requestStartupVerification(
    input: CreateStartupProfileInput,
    userId: string
  ): Promise<StartupProfile> {
    console.log("Creating startup profile with input:", { input, userId });
    
    // Use the original create_startup_profile function (without industry parameter)
    const { data, error } = await supabase.rpc("create_startup_profile", {
      p_owner_user_id: userId,
      p_name: input.name,
      p_logo_url: input.logoUrl || '',
      p_website: input.website || '',
      p_description: input.description || '',
    });

    console.log("Database response:", { data, error });
    if (error) {
      console.error("Full error details:", JSON.stringify(error, null, 2));
      throw new Error(error.message);
    }
    if (!data || data.length === 0) throw new Error("Failed to create startup profile");

    const result = data[0];
    console.log("Parsed result:", result);

    // If industry was provided, update the profile to include it
    if (input.industry) {
      try {
        console.log("Updating profile with industry:", input.industry);
        const { data: updatedData, error: updateError } = await supabase
          .from("startup_profiles")
          .update({ industry: input.industry })
          .eq("id", result.id)
          .select()
          .single();

        if (updateError) {
          console.warn("Failed to update industry (column may not exist):", updateError.message);
          // Continue without industry - the profile was still created successfully
        } else {
          console.log("Industry updated successfully:", updatedData);
          result.industry = updatedData.industry;
        }
      } catch (updateError) {
        console.warn("Error updating industry:", updateError);
        // Continue without industry - the profile was still created successfully
      }
    }

    return {
      id: result.id,
      ownerUserId: result.owner_user_id,
      name: result.name,
      logoUrl: result.logo_url,
      website: result.website,
      description: result.description,
      industry: result.industry || input.industry || null,
      status: result.status,
      createdAt: new Date(result.created_at),
      updatedAt: new Date(result.updated_at),
    };
  }

  async reviewStartup(
    id: string,
    decision: "verify" | "reject",
    note?: string,
    adminUserId?: string
  ): Promise<StartupProfile> {
    const status = decision === "verify" ? "verified" : "rejected";

    const { data, error } = await supabase
      .from("startup_profiles")
      .update({
        status,
        reviewed_by: adminUserId,
        review_note: note,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    if (decision === "verify") {
      await eventEmitter.emit({
        type: "StartupVerified",
        timestamp: new Date(),
        data: { startupId: id, verifiedBy: adminUserId || "" },
      });
    }

    return {
      id: data.id,
      ownerUserId: data.owner_user_id,
      name: data.name,
      logoUrl: data.logo_url,
      website: data.website,
      description: data.description,
      industry: data.industry,
      status: data.status,
      ownerEmail: data.owner_email,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async updateStartupStatus(
    id: string,
    status: "pending" | "verified" | "rejected",
    note?: string,
    adminUserId?: string
  ): Promise<StartupProfile> {
    const { data, error } = await supabase
      .from("startup_profiles")
      .update({
        status,
        review_note: note,
        reviewed_by: adminUserId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Emit event if verified
    if (status === "verified") {
      await eventEmitter.emit({
        type: "StartupVerified",
        timestamp: new Date(),
        data: { startupId: id, verifiedBy: adminUserId || "" },
      });
    }

    return {
      id: data.id,
      ownerUserId: data.owner_user_id,
      name: data.name,
      logoUrl: data.logo_url,
      website: data.website,
      description: data.description,
      industry: data.industry,
      status: data.status,
      ownerEmail: data.owner_email,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async updateStartupProfile(
    id: string,
    input: CreateStartupProfileInput
  ): Promise<StartupProfile> {
    const { data, error } = await supabase
      .from("startup_profiles")
      .update({
        name: input.name,
        logo_url: input.logoUrl || null,
        website: input.website || null,
        description: input.description || null,
        industry: input.industry || null,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Failed to update startup profile:", error);
      throw new Error(error.message);
    }

    if (!data) throw new Error("Failed to update startup profile");

    return {
      id: data.id,
      ownerUserId: data.owner_user_id,
      name: data.name,
      logoUrl: data.logo_url,
      website: data.website,
      description: data.description,
      industry: data.industry,
      status: data.status,
      ownerEmail: data.owner_email,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getStartup(id: string): Promise<StartupProfile | null> {
    const { data, error } = await supabase
      .from("startup_profiles")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching startup:", error);
      return null;
    }

    if (!data) return null;

    return {
      id: data.id,
      ownerUserId: data.owner_user_id,
      name: data.name,
      logoUrl: data.logo_url,
      website: data.website,
      description: data.description,
      industry: data.industry,
      status: data.status,
      ownerEmail: data.owner_email,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getStartupByOwner(userId: string): Promise<StartupProfile | null> {
    console.log("🔍 getStartupByOwner called with userId:", userId);
    console.log("🔍 userId type:", typeof userId);
    console.log("🔍 userId length:", userId?.length);
    
    // First attempt: exact match
    let { data, error } = await supabase
      .from("startup_profiles")
      .select("*")
      .eq("owner_user_id", userId)
      .maybeSingle();

    if (error) {
      console.log("❌ getStartupByOwner error:", error);
      console.log("❌ Error details:", JSON.stringify(error, null, 2));
      
      // If RLS error, try to see what profiles exist (for debugging)
      console.log("🔍 Attempting to list all startup profiles for debugging...");
      const { data: allProfiles, error: listError } = await supabase
        .from("startup_profiles")
        .select("id, owner_user_id, name, status")
        .limit(5);
      
      if (!listError && allProfiles) {
        console.log("🔍 Sample startup profiles in DB:", allProfiles);
      }
      
      return null;
    }

    // If no data found with exact match, try alternative lookups
    if (!data) {
      console.log("ℹ️ No exact match found, trying alternative lookups...");
      
      // Try case-insensitive search
      const { data: altData, error: altError } = await supabase
        .from("startup_profiles")
        .select("*")
        .ilike("owner_user_id", userId)
        .maybeSingle();
      
      if (!altError && altData) {
        console.log("✅ Found profile with case-insensitive match:", altData);
        data = altData;
      } else {
        // List all profiles for this user to help debug
        console.log("🔍 Searching for any profiles containing user ID...");
        const { data: searchData, error: searchError } = await supabase
          .from("startup_profiles")
          .select("*")
          .ilike("owner_user_id", `%${userId}%`)
          .limit(1);
        
        if (!searchError && searchData && searchData.length > 0) {
          console.log("⚠️ Found profile with partial match:", searchData[0]);
          console.log("⚠️ Owner ID mismatch - Expected:", userId, "Found:", searchData[0].owner_user_id);
          data = searchData[0];
        } else {
          console.log("ℹ️ No startup profile found for user - user needs to create one");
          console.log("🔍 Debug info - Checked for userId:", userId);
          return null;
        }
      }
    }
    
    console.log("✅ getStartupByOwner found profile:", data);

    return {
      id: data.id,
      ownerUserId: data.owner_user_id,
      name: data.name,
      logoUrl: data.logo_url,
      website: data.website,
      description: data.description,
      industry: data.industry,
      status: data.status,
      ownerEmail: data.owner_email,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async listPendingStartups(): Promise<StartupProfile[]> {
    const { data, error } = await supabase
      .from("startup_profiles")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((item: any) => ({
      id: item.id,
      ownerUserId: item.owner_user_id,
      name: item.name,
      logoUrl: item.logo_url,
      website: item.website,
      description: item.description,
      industry: item.industry,
      status: item.status,
      createdAt: new Date(item.created_at),
      updatedAt: new Date(item.updated_at),
    }));
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      // Use authenticated client to bypass RLS
      const authenticatedClient = createAuthenticatedSupabaseClient(userId);
      
      const { data, error } = await authenticatedClient
        .from("user_profiles")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }

    if (!data) return null;

      return {
        id: data.id,
        userId: data.user_id,
        role: data.role,
        username: data.username,
        avatarUrl: data.avatar_url,
        ogBadge: data.og_badge || false,
        verifiedSocials: data.verified_socials,
        email: data.email,
        displayName: data.display_name,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      return null;
    }
  }

  async createUserProfile(input: {
    userId: string;
    role: string;
    email: string;
    username?: string;
  }): Promise<UserProfile> {
    try {
      console.log("📝 Creating user profile:", input);
      
      // Use authenticated client to bypass RLS
      const authenticatedClient = createAuthenticatedSupabaseClient(input.userId);
      
      const { data, error } = await authenticatedClient
        .from("user_profiles")
        .insert({
          user_id: input.userId,
          role: input.role,
          username: input.username || input.email.split('@')[0],
          avatar_url: null,
          og_badge: false,
          verified_socials: {}
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating user profile:", error);
        throw error;
      }

      console.log("✅ User profile created:", data);

      return {
        id: data.id,
        userId: data.user_id,
        role: data.role,
        username: data.username,
        avatarUrl: data.avatar_url,
        ogBadge: data.og_badge || false,
        verifiedSocials: data.verified_socials,
        email: data.email,
        displayName: data.display_name,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      console.error("❌ Failed to create user profile:", error);
      throw error;
    }
  }

  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>
  ): Promise<UserProfile> {
    console.log("🔧 Beta mode: Updating user profile (RLS disabled)");
    console.log("📝 Update data:", { userId, updates });
    
    // First, check if the user profile exists
    const { error: fetchError } = await supabase
      .from("user_profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (fetchError) {
      console.error("❌ Failed to fetch existing profile:", fetchError);
      throw new Error(`User profile not found: ${fetchError.message}`);
    }

    // Update the profile
    const { data, error } = await supabase
      .from("user_profiles")
      .update({
        username: updates.username,
        avatar_url: updates.avatarUrl,
        og_badge: updates.ogBadge,
        verified_socials: updates.verifiedSocials,
        email: updates.email,
        display_name: updates.displayName,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      console.error("❌ Failed to update profile:", error);
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error("No data returned from update");
    }

    console.log("✅ Profile updated successfully:", data);

    return {
      id: data.id,
      userId: data.user_id,
      role: data.role,
      username: data.username,
      avatarUrl: data.avatar_url,
      ogBadge: data.og_badge || false,
      verifiedSocials: data.verified_socials,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async grantOgBadge(userId: string): Promise<void> {
    if (!features.ogBadgeOpenSignup) return;

    try {
      const { error } = await supabase
        .from("user_profiles")
        .update({ og_badge: true })
        .eq("user_id", userId)
        .eq("og_badge", false); // Only update if not already granted

      if (error) {
        console.warn("Failed to grant OG badge:", error.message);
      }
    } catch (error) {
      console.warn("Failed to grant OG badge:", error);
    }
  }

  async listVerifiedStartups(): Promise<StartupProfile[]> {
    const { data, error } = await supabase
      .from("startup_profiles")
      .select("*")
      .eq("status", "verified")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to load verified startups:", error);
      return [];
    }

    return (data || []).map((row) => ({
      id: row.id,
      ownerUserId: row.owner_user_id,
      name: row.name,
      logoUrl: row.logo_url,
      website: row.website,
      description: row.description,
      industry: row.industry,
      status: row.status,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  async updateUserEmail(userId: string, email: string, displayName?: string): Promise<void> {
    try {
      const { error } = await supabase.rpc('update_user_email', {
        user_clerk_id: userId,
        user_email: email,
        user_display_name: displayName
      });

      if (error) {
        console.error('Failed to update user email:', error);
        throw new Error(`Failed to update user email: ${error.message}`);
      }

      console.log('✅ User email updated successfully');
    } catch (error) {
      console.error('❌ Error updating user email:', error);
      throw error;
    }
  }

  async getUserEmailByClerkId(userId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase.rpc('get_user_email_by_clerk_id', {
        user_clerk_id: userId
      });

      if (error) {
        console.error('Failed to get user email:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('❌ Error getting user email:', error);
      return null;
    }
  }

  async deleteStartupProfile(startupId: string, userId: string): Promise<void> {
    try {
      console.log('🗑️ Deleting startup profile:', startupId, 'for user:', userId);
      
      // First, verify the user owns this startup profile
      const { data: startup, error: fetchError } = await supabase
        .from("startup_profiles")
        .select("id, owner_user_id")
        .eq("id", startupId)
        .single();

      if (fetchError || !startup) {
        throw new Error("Startup profile not found");
      }

      if (startup.owner_user_id !== userId) {
        throw new Error("You don't have permission to delete this startup profile");
      }

      // Check if there are any campaigns associated with this startup
      const { data: campaigns, error: campaignsError } = await supabase
        .from("campaigns")
        .select("id")
        .eq("startup_id", startupId);

      if (campaignsError) {
        console.error('Failed to check campaigns:', campaignsError);
        throw new Error("Failed to check associated campaigns");
      }

      if (campaigns && campaigns.length > 0) {
        throw new Error(`Cannot delete startup profile: You have ${campaigns.length} active quest(s). Please delete all quests first before deleting your profile.`);
      }

      // Delete the startup profile
      const { error: deleteError } = await supabase
        .from("startup_profiles")
        .delete()
        .eq("id", startupId)
        .eq("owner_user_id", userId); // Double-check ownership

      if (deleteError) {
        console.error('Failed to delete startup profile:', deleteError);
        throw new Error(`Failed to delete startup profile: ${deleteError.message}`);
      }

      console.log('✅ Startup profile deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting startup profile:', error);
      throw error;
    }
  }
}

export const profilesService = new SupabaseProfiles();
