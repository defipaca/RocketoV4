// Test database connection and RLS status
import { createClient } from '@supabase/supabase-js';
import { env } from '@rocketo/config';

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

async function testConnection() {
  console.log('🔍 Testing database connection...');
  console.log('📡 Supabase URL:', env.SUPABASE_URL);
  console.log('🔑 Using anon key (no auth headers)');
  
  try {
    // Test 1: Check if we can read from campaigns table
    console.log('\n📖 Test 1: Reading from campaigns table...');
    const { data: campaigns, error: readError } = await supabase
      .from('campaigns')
      .select('id, title')
      .limit(1);
      
    if (readError) {
      console.error('❌ Read error:', readError);
    } else {
      console.log('✅ Read successful:', campaigns);
    }
    
    // Test 2: Check if we can read from startup_profiles table
    console.log('\n📖 Test 2: Reading from startup_profiles table...');
    const { data: profiles, error: profilesError } = await supabase
      .from('startup_profiles')
      .select('id, name')
      .limit(1);
      
    if (profilesError) {
      console.error('❌ Profiles read error:', profilesError);
    } else {
      console.log('✅ Profiles read successful:', profiles);
    }
    
    // Test 3: Try to insert a test campaign
    console.log('\n📝 Test 3: Inserting test campaign...');
    const testStartupId = profiles && profiles.length > 0 ? profiles[0].id : 'test-startup-id';
    
    const { data: insertData, error: insertError } = await supabase
      .from('campaigns')
      .insert({
        startup_id: testStartupId,
        title: 'Test Campaign - ' + Date.now(),
        summary: 'Test summary',
        details_md: 'Test details',
        budget_points: 100,
        status: 'draft'
      })
      .select()
      .single();
      
    if (insertError) {
      console.error('❌ Insert error:', insertError);
      console.error('❌ Error details:', JSON.stringify(insertError, null, 2));
    } else {
      console.log('✅ Insert successful:', insertData);
      
      // Clean up test record
      await supabase
        .from('campaigns')
        .delete()
        .eq('id', insertData.id);
      console.log('🧹 Test record cleaned up');
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

testConnection();

