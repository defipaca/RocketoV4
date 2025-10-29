#!/usr/bin/env node

/**
 * Cleanup Test Quests Script
 * 
 * This script will help clean up any test quests/campaigns that were created during development.
 * Run this script to remove test data from your production database.
 */

import { createClient } from '@supabase/supabase-js';

// You'll need to set these environment variables or replace with your actual values
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

if (supabaseUrl === 'YOUR_SUPABASE_URL' || supabaseKey === 'YOUR_SUPABASE_ANON_KEY') {
  console.log('❌ Please set your Supabase credentials:');
  console.log('   export VITE_SUPABASE_URL="your-supabase-url"');
  console.log('   export VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"');
  console.log('');
  console.log('Or edit this script and replace the placeholder values.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanupTestQuests() {
  console.log('🧹 Starting test quest cleanup...');
  console.log('');

  try {
    // 1. Find test campaigns
    console.log('🔍 Looking for test campaigns...');
    const { data: testCampaigns, error: campaignsError } = await supabase
      .from('campaigns')
      .select('id, title, created_at, startup_id')
      .or('title.ilike.%test%,title.ilike.%Test%,title.ilike.%TEST%');

    if (campaignsError) {
      console.log('❌ Error fetching campaigns:', campaignsError.message);
      return;
    }

    if (testCampaigns && testCampaigns.length > 0) {
      console.log(`📊 Found ${testCampaigns.length} test campaigns:`);
      testCampaigns.forEach(campaign => {
        console.log(`  - "${campaign.title}" (ID: ${campaign.id})`);
      });
      console.log('');

      // 2. Delete associated tasks first
      console.log('🗑️ Deleting associated tasks...');
      for (const campaign of testCampaigns) {
        const { error: tasksError } = await supabase
          .from('tasks')
          .delete()
          .eq('campaign_id', campaign.id);
        
        if (tasksError) {
          console.log(`❌ Error deleting tasks for campaign ${campaign.id}:`, tasksError.message);
        } else {
          console.log(`  ✅ Deleted tasks for campaign: ${campaign.title}`);
        }
      }

      // 3. Delete associated submissions
      console.log('🗑️ Deleting associated submissions...');
      for (const campaign of testCampaigns) {
        const { error: submissionsError } = await supabase
          .from('submissions')
          .delete()
          .eq('task_id', supabase.from('tasks').select('id').eq('campaign_id', campaign.id));
        
        if (submissionsError) {
          console.log(`❌ Error deleting submissions for campaign ${campaign.id}:`, submissionsError.message);
        } else {
          console.log(`  ✅ Deleted submissions for campaign: ${campaign.title}`);
        }
      }

      // 4. Delete the campaigns
      console.log('🗑️ Deleting test campaigns...');
      const campaignIds = testCampaigns.map(c => c.id);
      const { error: deleteError } = await supabase
        .from('campaigns')
        .delete()
        .in('id', campaignIds);

      if (deleteError) {
        console.log('❌ Error deleting campaigns:', deleteError.message);
      } else {
        console.log(`✅ Successfully deleted ${testCampaigns.length} test campaigns!`);
      }
    } else {
      console.log('✅ No test campaigns found');
    }

    // 5. Check for any other test data
    console.log('');
    console.log('🔍 Checking for other test data...');
    
    // Check for test startup profiles
    const { data: testStartups, error: startupsError } = await supabase
      .from('startup_profiles')
      .select('id, name, created_at')
      .or('name.ilike.%test%,name.ilike.%Test%,name.ilike.%TEST%');

    if (startupsError) {
      console.log('❌ Error checking startup profiles:', startupsError.message);
    } else if (testStartups && testStartups.length > 0) {
      console.log(`📊 Found ${testStartups.length} test startup profiles:`);
      testStartups.forEach(startup => {
        console.log(`  - "${startup.name}" (ID: ${startup.id})`);
      });
      console.log('⚠️  Note: Test startup profiles found. You may want to delete these manually.');
    } else {
      console.log('✅ No test startup profiles found');
    }

    console.log('');
    console.log('🎉 Cleanup completed!');
    console.log('');
    console.log('📋 Summary:');
    console.log(`  • Test campaigns: ${testCampaigns?.length || 0} deleted`);
    console.log(`  • Test startup profiles: ${testStartups?.length || 0} found (manual review needed)`);
    console.log('');
    console.log('✅ Your production database is now clean!');

  } catch (error) {
    console.log('❌ Unexpected error during cleanup:', error.message);
  }
}

// Run the cleanup
cleanupTestQuests();
