#!/usr/bin/env node

/**
 * Script to create the quest-proofs storage bucket in Supabase
 * Run this once to set up the storage bucket for quest proof screenshots
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '../.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Need service role key for admin operations

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   VITE_SUPABASE_URL:', !!supabaseUrl);
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createQuestProofsBucket() {
  try {
    console.log('🚀 Creating quest-proofs storage bucket...');
    
    // Create the bucket
    const { data, error } = await supabase.storage.createBucket('quest-proofs', {
      public: true,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      fileSizeLimit: 10485760, // 10MB
    });

    if (error) {
      if (error.message.includes('already exists')) {
        console.log('✅ quest-proofs bucket already exists');
        return;
      }
      throw error;
    }

    console.log('✅ Successfully created quest-proofs bucket:', data);
    
    // Set up RLS policy for the bucket
    console.log('🔐 Setting up RLS policies...');
    
    // Allow public read access to uploaded files
    const { error: policyError } = await supabase.rpc('create_storage_policy', {
      bucket_name: 'quest-proofs',
      policy_name: 'Public read access',
      policy: 'SELECT',
      definition: 'true'
    });
    
    if (policyError) {
      console.warn('⚠️  Could not create RLS policy (may need to be done manually):', policyError.message);
    } else {
      console.log('✅ RLS policies configured');
    }
    
  } catch (error) {
    console.error('❌ Failed to create quest-proofs bucket:', error.message);
    console.log('\n💡 You may need to create this bucket manually in the Supabase dashboard:');
    console.log('   1. Go to Storage in your Supabase dashboard');
    console.log('   2. Create a new bucket named "quest-proofs"');
    console.log('   3. Make it public');
    console.log('   4. Set file size limit to 10MB');
    console.log('   5. Allow image MIME types');
  }
}

// Run the script
createQuestProofsBucket().then(() => {
  console.log('🎉 Storage setup complete!');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Storage setup failed:', error);
  process.exit(1);
});

