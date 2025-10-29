#!/usr/bin/env node

/**
 * Create startup wallets for all existing startups
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createStartupWallets() {
  console.log('🔧 Creating startup wallets for all existing startups\n');

  try {
    // Step 1: Get all existing startups
    console.log('📊 Step 1: Get all existing startups');
    const { data: startups, error: startupsError } = await supabase
      .from('startup_profiles')
      .select('id, name, owner_user_id, created_at')
      .order('created_at', { ascending: false });
    
    if (startupsError) {
      console.log('❌ Error fetching startups:', startupsError);
      return;
    }
    
    console.log('✅ Found startups:', startups?.length);
    startups?.forEach(s => console.log(`  - ${s.name} (${s.id})`));

    // Step 2: Check which startups already have wallets
    console.log('\n📊 Step 2: Check existing startup wallets');
    const startupIds = startups?.map(s => s.id) || [];
    const { data: existingWallets, error: walletsError } = await supabase
      .from('wallets')
      .select('user_id')
      .in('user_id', startupIds);
    
    if (walletsError) {
      console.log('❌ Error checking existing wallets:', walletsError);
      return;
    }
    
    const existingWalletIds = existingWallets?.map(w => w.user_id) || [];
    console.log('✅ Existing startup wallets:', existingWalletIds.length);

    // Step 3: Create wallets for startups that don't have them
    console.log('\n📊 Step 3: Create missing startup wallets');
    const startupsNeedingWallets = startups?.filter(s => !existingWalletIds.includes(s.id)) || [];
    
    if (startupsNeedingWallets.length === 0) {
      console.log('✅ All startups already have wallets');
      return;
    }

    console.log(`Creating wallets for ${startupsNeedingWallets.length} startups...`);
    
    for (const startup of startupsNeedingWallets) {
      console.log(`Creating wallet for ${startup.name}...`);
      
      const { data: wallet, error: createError } = await supabase
        .from('wallets')
        .insert({
          user_id: startup.id,  // Use startup ID as user_id
          points: 500,          // Give 500 points for quest creation
          lifetime_points: 500,
          cash_cents: 0,
        })
        .select()
        .single();
      
      if (createError) {
        console.log(`❌ Error creating wallet for ${startup.name}:`, createError);
      } else {
        console.log(`✅ Created wallet for ${startup.name}:`, wallet);
      }
    }

    // Step 4: Verify results
    console.log('\n📊 Step 4: Verify results');
    const { data: allStartupWallets, error: verifyError } = await supabase
      .from('wallets')
      .select('user_id, points, lifetime_points, created_at')
      .in('user_id', startupIds);
    
    if (verifyError) {
      console.log('❌ Error verifying wallets:', verifyError);
    } else {
      console.log('✅ All startup wallets:', allStartupWallets);
    }

  } catch (error) {
    console.error('❌ Create startup wallets failed:', error);
  }
}

// Run the creation
createStartupWallets();
