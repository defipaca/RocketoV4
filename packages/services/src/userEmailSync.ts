import { profilesService } from "@rocketo/data";

/**
 * Service to sync user emails from Clerk to the database
 * This helps populate the email fields that were missing
 */
export class UserEmailSyncService {
  /**
   * Sync current user's email to the database
   * Call this when a user signs in or when their profile is accessed
   */
  static async syncCurrentUserEmail(clerkUserId: string, email: string, displayName?: string): Promise<void> {
    try {
      console.log('🔄 Syncing user email to database:', { clerkUserId, email, displayName });
      
      await profilesService.updateUserEmail(clerkUserId, email, displayName);
      
      console.log('✅ User email synced successfully');
    } catch (error) {
      console.warn('⚠️ Failed to sync user email:', error);
      // Don't throw error - this shouldn't break the user experience
    }
  }

  /**
   * Get user email by Clerk ID
   * Useful for admin functions or when you need to look up user emails
   */
  static async getUserEmail(clerkUserId: string): Promise<string | null> {
    try {
      return await profilesService.getUserEmailByClerkId(clerkUserId);
    } catch (error) {
      console.warn('⚠️ Failed to get user email:', error);
      return null;
    }
  }

  /**
   * Batch sync emails for multiple users
   * This would be useful for admin operations or data migration
   */
  static async batchSyncUserEmails(userEmailMap: Record<string, { email: string; displayName?: string }>): Promise<void> {
    const promises = Object.entries(userEmailMap).map(([clerkUserId, { email, displayName }]) =>
      this.syncCurrentUserEmail(clerkUserId, email, displayName)
    );

    await Promise.allSettled(promises);
    console.log('✅ Batch email sync completed');
  }
}

export const userEmailSyncService = UserEmailSyncService;
