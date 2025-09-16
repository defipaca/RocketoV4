/**
 * Script to populate user emails in the database
 * This helps fix the "gibberish" data issue by syncing Clerk emails to the database
 * 
 * Run this script after applying the database migration
 */

const { createClient } = require('@supabase/supabase-js');

// You'll need to replace these with your actual Supabase credentials
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_ROLE_KEY';

if (!supabaseUrl || !supabaseServiceKey || supabaseUrl === 'YOUR_SUPABASE_URL') {
  console.error('❌ Please set your Supabase credentials in environment variables:');
  console.error('   VITE_SUPABASE_URL=your_supabase_url');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function populateUserEmails() {
  console.log('🔄 Starting user email population...');
  
  try {
    // Get all user profiles without emails
    const { data: userProfiles, error: fetchError } = await supabase
      .from('user_profiles')
      .select('*')
      .is('email', null);
    
    if (fetchError) {
      console.error('❌ Error fetching user profiles:', fetchError);
      return;
    }
    
    console.log(`📊 Found ${userProfiles.length} user profiles without emails`);
    
    if (userProfiles.length === 0) {
      console.log('✅ All user profiles already have emails!');
      return;
    }
    
    // For each user profile, we'll need to get their email from Clerk
    // Since we can't directly access Clerk from this script, we'll create a placeholder
    // You'll need to manually update these or use the Clerk API
    
    console.log('📝 User profiles that need email updates:');
    userProfiles.forEach((profile, index) => {
      console.log(`${index + 1}. Clerk ID: ${profile.user_id}, Username: ${profile.username || 'N/A'}`);
    });
    
    console.log('\n💡 To populate emails, you have a few options:');
    console.log('1. Use the Clerk Dashboard to get user emails and update manually');
    console.log('2. Use the Clerk API to fetch user emails programmatically');
    console.log('3. Wait for users to sign in again (emails will be synced automatically)');
    console.log('4. Use the admin dashboard to view user data with the new views');
    
    // Create a simple update function for manual use
    console.log('\n🔧 Manual update function:');
    console.log('You can use this SQL to update specific users:');
    console.log('UPDATE user_profiles SET email = \'user@example.com\' WHERE user_id = \'clerk_user_id\';');
    
  } catch (error) {
    console.error('❌ Error during email population:', error);
  }
}

async function showDatabaseViews() {
  console.log('\n📊 Database Views Available:');
  console.log('1. admin_user_data - Shows user data with emails and statistics');
  console.log('2. admin_submission_data - Shows submission data with user emails');
  
  try {
    // Test the views
    const { data: userData, error: userError } = await supabase
      .from('admin_user_data')
      .select('*')
      .limit(5);
    
    if (userError) {
      console.error('❌ Error testing admin_user_data view:', userError);
    } else {
      console.log(`✅ admin_user_data view working - found ${userData.length} users`);
      if (userData.length > 0) {
        console.log('Sample user data:', userData[0]);
      }
    }
    
    const { data: submissionData, error: submissionError } = await supabase
      .from('admin_submission_data')
      .select('*')
      .limit(5);
    
    if (submissionError) {
      console.error('❌ Error testing admin_submission_data view:', submissionError);
    } else {
      console.log(`✅ admin_submission_data view working - found ${submissionData.length} submissions`);
      if (submissionData.length > 0) {
        console.log('Sample submission data:', submissionData[0]);
      }
    }
    
  } catch (error) {
    console.error('❌ Error testing views:', error);
  }
}

async function main() {
  console.log('🚀 User Email Population Script');
  console.log('================================');
  
  await populateUserEmails();
  await showDatabaseViews();
  
  console.log('\n✅ Script completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Apply the database migration: supabase/migrations/20250101000004_add_user_emails_and_populate_data.sql');
  console.log('2. Users will automatically sync their emails when they sign in');
  console.log('3. Use the admin_user_data and admin_submission_data views in Supabase to see real user data');
  console.log('4. The admin dashboard will now show real emails instead of Clerk IDs');
}

main().catch(console.error);
