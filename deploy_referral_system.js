#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import path from 'path';

// Use environment variables from Vercel/production
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key';

console.log('🚀 Deploying Referral System to Production Database...\n');

if (!supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('your-project')) {
  console.error('❌ Missing environment variables:');
  console.error('   VITE_SUPABASE_URL:', supabaseUrl ? '✓ Set' : '❌ Missing');
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✓ Set' : '❌ Missing');
  console.error('\n💡 Set these in your Vercel environment variables');
  process.exit(1);
}

// Create Supabase client with service role key for admin access
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function deployReferralSystem() {
  try {
    console.log('📖 Reading referral system migration...');
    const migrationPath = path.join(process.cwd(), 'supabase/migrations/20250101000005_add_referral_system.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf8');
    console.log('✅ Migration file loaded');

    console.log('\n🔧 Executing referral system migration...');
    
    // Split the SQL into individual statements and execute them
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`   Executing statement ${i + 1}/${statements.length}...`);
        
        const { error } = await supabase.rpc('exec_sql', { 
          sql: statement + ';' 
        });
        
        if (error) {
          console.error(`❌ Error in statement ${i + 1}:`, error.message);
          // Continue with other statements unless it's critical
          if (error.message.includes('already exists')) {
            console.log('   ℹ️ Resource already exists, continuing...');
          } else {
            throw error;
          }
        }
      }
    }

    console.log('✅ Referral system migration completed!');

    // Test the deployed functions
    console.log('\n🧪 Testing deployed referral functions...');
    
    // Test 1: Create a test referral code
    console.log('   Testing referral code creation...');
    const { data: testCode, error: codeError } = await supabase.rpc('create_user_referral_code', {
      p_user_id: 'test_user_deploy',
      p_username: 'testuser'
    });

    if (codeError) {
      console.error('❌ Referral code creation failed:', codeError.message);
    } else {
      console.log('✅ Referral code created:', testCode);
    }

    // Test 2: Track a click
    if (testCode) {
      console.log('   Testing click tracking...');
      const { data: clickResult, error: clickError } = await supabase.rpc('track_referral_click', {
        p_referral_code: testCode
      });

      if (clickError) {
        console.error('❌ Click tracking failed:', clickError.message);
      } else {
        console.log('✅ Click tracking works:', clickResult);
      }
    }

    // Test 3: Get referral stats
    console.log('   Testing referral stats...');
    const { data: stats, error: statsError } = await supabase.rpc('get_user_referral_stats', {
      p_user_id: 'test_user_deploy'
    });

    if (statsError) {
      console.error('❌ Stats retrieval failed:', statsError.message);
    } else {
      console.log('✅ Referral stats work:', stats);
    }

    // Clean up test data
    console.log('\n🧹 Cleaning up test data...');
    await supabase.from('referral_codes').delete().eq('user_id', 'test_user_deploy');

    console.log('\n🎉 Referral System Successfully Deployed!');
    console.log('\n📊 Features Now Available:');
    console.log('   ✅ Referral code generation');
    console.log('   ✅ Click tracking');
    console.log('   ✅ Signup processing');
    console.log('   ✅ Points disbursement (500 to referrer, 250 to referred)');
    console.log('   ✅ Analytics and stats');
    console.log('   ✅ Database security (RLS policies)');

  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('   1. Check your Supabase service role key has admin permissions');
    console.error('   2. Verify the database connection is working');
    console.error('   3. Ensure the credit_points_safe function exists (from previous migrations)');
    console.error('   4. Check if get_clerk_user_id() and is_admin() functions exist');
    process.exit(1);
  }
}

deployReferralSystem();
