// Debug script to check points allocation system
// This will help identify why points are not being allocated

const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabaseUrl = 'https://ipdeztlhknzcjjtzjpri.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwZGV6dGxoa256Y2pqdHpqcHJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU3MzQwMDAsImV4cCI6MjA1MTMxMDAwMH0.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function debugPointsAllocation() {
  console.log('🔍 Debugging Points Allocation System...\n');

  const testUserId = 'user_32EUTIJrdHa7E2dno6buRHqehrF';
  const testTaskId = 'f7031147-2a14-4705-99d1-92a2b6bf5ae1';

  try {
    // Step 1: Check if the user has any submissions
    console.log('📋 Step 1: Checking user submissions...');
    const { data: submissions, error: submissionsError } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', testUserId);

    if (submissionsError) {
      console.error('❌ Error fetching submissions:', submissionsError);
    } else {
      console.log(`📝 Found ${submissions?.length || 0} submissions for user ${testUserId}:`);
      submissions?.forEach((sub, index) => {
        console.log(`  ${index + 1}. Task: ${sub.task_id}, Status: ${sub.status}, Created: ${sub.created_at}`);
      });
    }

    // Step 2: Check if there are any approved submissions
    console.log('\n📋 Step 2: Checking approved submissions...');
    const { data: approvedSubmissions, error: approvedError } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', testUserId)
      .eq('status', 'approved');

    if (approvedError) {
      console.error('❌ Error fetching approved submissions:', approvedError);
    } else {
      console.log(`✅ Found ${approvedSubmissions?.length || 0} approved submissions:`);
      approvedSubmissions?.forEach((sub, index) => {
        console.log(`  ${index + 1}. Task: ${sub.task_id}, Approved: ${sub.reviewed_at}`);
      });
    }

    // Step 3: Check task details for the specific task
    console.log('\n📋 Step 3: Checking task details...');
    const { data: taskData, error: taskError } = await supabase
      .from('tasks')
      .select('*, campaigns!inner(*)')
      .eq('id', testTaskId)
      .single();

    if (taskError) {
      console.error('❌ Error fetching task:', taskError);
    } else {
      console.log('📝 Task details:');
      console.log(`  - ID: ${taskData.id}`);
      console.log(`  - Title: ${taskData.title}`);
      console.log(`  - Reward Points: ${taskData.reward_points}`);
      console.log(`  - Campaign Budget: ${taskData.campaigns?.budget_points}`);
      console.log(`  - Distribution Method: ${taskData.campaigns?.distribution_method}`);
      
      // Check if it's a cash quest
      const isCashQuest = taskData.campaigns?.budget_points <= 10 && taskData.reward_points <= 1;
      console.log(`  - Is Cash Quest: ${isCashQuest}`);
    }

    // Step 4: Check if database functions exist
    console.log('\n📋 Step 4: Checking database functions...');
    const { data: functions, error: functionsError } = await supabase
      .from('pg_proc')
      .select('proname')
      .in('proname', ['credit_points_safe', 'debit_points_safe']);

    if (functionsError) {
      console.error('❌ Error checking functions:', functionsError);
    } else {
      console.log('🔧 Available functions:');
      functions?.forEach((func, index) => {
        console.log(`  ${index + 1}. ${func.proname}`);
      });
    }

    // Step 5: Test credit_points_safe function
    console.log('\n📋 Step 5: Testing credit_points_safe function...');
    const { error: creditError } = await supabase.rpc('credit_points_safe', {
      p_user_id: testUserId,
      p_points: 10,
      p_description: 'Debug test credit',
      p_metadata: { debug: true }
    });

    if (creditError) {
      console.error('❌ credit_points_safe failed:', creditError);
    } else {
      console.log('✅ credit_points_safe function works!');
    }

    // Step 6: Check wallet balance
    console.log('\n📋 Step 6: Checking wallet balance...');
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (walletError && walletError.code !== 'PGRST116') {
      console.error('❌ Error fetching wallet:', walletError);
    } else if (wallet) {
      console.log('💰 Wallet details:');
      console.log(`  - Points: ${wallet.points}`);
      console.log(`  - Lifetime Points: ${wallet.lifetime_points}`);
      console.log(`  - Updated: ${wallet.updated_at}`);
    } else {
      console.log('⚠️ No wallet found for user');
    }

    // Step 7: Check recent transactions
    console.log('\n📋 Step 7: Checking recent transactions...');
    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', testUserId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (transactionsError) {
      console.error('❌ Error fetching transactions:', transactionsError);
    } else {
      console.log(`📝 Found ${transactions?.length || 0} recent transactions:`);
      transactions?.forEach((tx, index) => {
        console.log(`  ${index + 1}. ${tx.type} ${tx.points} points - ${tx.description} (${tx.created_at})`);
      });
    }

    // Step 8: Check if there are any pending submissions that should be auto-approved
    console.log('\n📋 Step 8: Checking for pending submissions...');
    const { data: pendingSubmissions, error: pendingError } = await supabase
      .from('submissions')
      .select('*')
      .eq('user_id', testUserId)
      .eq('status', 'pending');

    if (pendingError) {
      console.error('❌ Error fetching pending submissions:', pendingError);
    } else {
      console.log(`⏳ Found ${pendingSubmissions?.length || 0} pending submissions:`);
      pendingSubmissions?.forEach((sub, index) => {
        console.log(`  ${index + 1}. Task: ${sub.task_id}, Created: ${sub.created_at}`);
      });
    }

    console.log('\n🔍 Debug completed!');

  } catch (error) {
    console.error('❌ Debug failed with error:', error);
  }
}

// Run the debug
debugPointsAllocation();

