import { supabase } from "./client";
import type { Campaign } from "@rocketo/domain";

export interface DistributionResult {
  userId: string;
  rewardPoints: number;
  rewardCashCents?: number;
  distributionMethod: 'fcfs' | 'lottery' | 'equal';
  totalParticipants: number;
  selectedParticipants: number;
}

export class DistributionService {
  /**
   * Distribute rewards based on the campaign's distribution method
   */
  async distributeRewards(
    campaignId: string,
    approvedSubmissions: Array<{ userId: string; taskId: string }>
  ): Promise<DistributionResult[]> {
    // Get campaign details
    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("id, distribution_method, budget_points, status")
      .eq("id", campaignId)
      .single();

    if (campaignError || !campaign) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    // Get task details for reward calculation
    const { data: tasks, error: tasksError } = await supabase
      .from("tasks")
      .select("id, reward_points, metadata, campaigns!inner(budget_points)")
      .eq("campaign_id", campaignId);

    if (tasksError || !tasks || tasks.length === 0) {
      throw new Error(`No tasks found for campaign: ${campaignId}`);
    }

    const task = tasks[0];
    const isCashQuest = task.campaigns?.[0]?.budget_points <= 10 && task.reward_points <= 1;
    const rewardPoints = task.reward_points;
    const rewardCashCents = isCashQuest ? 500 : undefined; // $5.00 default for testing

    const totalParticipants = approvedSubmissions.length;
    
    if (totalParticipants === 0) {
      return [];
    }

    let selectedParticipants: Array<{ userId: string; taskId: string }> = [];

    switch (campaign.distribution_method) {
      case 'fcfs':
        // First Come First Serve - all participants get rewards
        selectedParticipants = approvedSubmissions;
        break;
        
      case 'lottery':
        // Lucky Draw - random selection
        selectedParticipants = this.selectRandomParticipants(approvedSubmissions, totalParticipants);
        break;
        
      case 'equal':
        // Equal Distribution - all participants get equal share
        selectedParticipants = approvedSubmissions;
        break;
        
      default:
        throw new Error(`Unknown distribution method: ${campaign.distribution_method}`);
    }

    // Calculate rewards based on distribution method
    const results: DistributionResult[] = selectedParticipants.map(submission => {
      let finalRewardPoints = rewardPoints;
      let finalRewardCashCents = rewardCashCents;

      if (campaign.distribution_method === 'equal') {
        // For equal distribution, split the total budget equally
        const totalBudget = campaign.budget_points;
        const pointsPerPerson = Math.floor(totalBudget / totalParticipants);
        finalRewardPoints = pointsPerPerson;
        
        if (isCashQuest) {
          // For cash quests, calculate equal cash distribution
          const totalCashCents = totalParticipants * (rewardCashCents || 0);
          finalRewardCashCents = Math.floor(totalCashCents / totalParticipants);
        }
      }

      return {
        userId: submission.userId,
        rewardPoints: finalRewardPoints,
        rewardCashCents: finalRewardCashCents,
        distributionMethod: campaign.distribution_method,
        totalParticipants,
        selectedParticipants: selectedParticipants.length
      };
    });

    return results;
  }

  /**
   * Select random participants for lottery distribution
   */
  private selectRandomParticipants(
    submissions: Array<{ userId: string; taskId: string }>,
    totalParticipants: number
  ): Array<{ userId: string; taskId: string }> {
    // For lottery, we'll select a random subset (e.g., 50% of participants)
    const selectionRatio = 0.5; // 50% selection rate
    const selectedCount = Math.max(1, Math.floor(totalParticipants * selectionRatio));
    
    // Shuffle and select
    const shuffled = [...submissions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, selectedCount);
  }

  /**
   * Get distribution statistics for a campaign
   */
  async getDistributionStats(campaignId: string): Promise<{
    totalSubmissions: number;
    approvedSubmissions: number;
    distributionMethod: string;
    totalRewardPoints: number;
    totalRewardCashCents?: number;
  }> {
    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("distribution_method, budget_points")
      .eq("id", campaignId)
      .single();

    if (campaignError || !campaign) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    // Get submission counts
    const { data: submissions, error: submissionsError } = await supabase
      .from("submissions")
      .select("id, status")
      .eq("task_id", campaignId); // Assuming task_id references campaign

    if (submissionsError) {
      throw new Error(`Failed to get submissions: ${submissionsError.message}`);
    }

    const totalSubmissions = submissions?.length || 0;
    const approvedSubmissions = submissions?.filter(s => s.status === 'approved').length || 0;

    return {
      totalSubmissions,
      approvedSubmissions,
      distributionMethod: campaign.distribution_method,
      totalRewardPoints: campaign.budget_points,
      totalRewardCashCents: campaign.budget_points <= 10 ? 500 : undefined
    };
  }
}

export const distributionService = new DistributionService();
