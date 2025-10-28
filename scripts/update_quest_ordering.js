#!/usr/bin/env node

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
import { config } from 'dotenv';
// Load server env (service role key) if present
config({ path: join(__dirname, '..', '.env.server.local') });
// Load app env for VITE_SUPABASE_URL
config({ path: join(__dirname, '..', 'apps', 'web', '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL) {
  console.error('❌ VITE_SUPABASE_URL environment variable is required');
  process.exit(1);
}

if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY environment variable is required');
  process.exit(1);
}

async function executeSQLDirect(sql) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/sql',
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Prefer': 'return=minimal'
    },
    body: sql
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`SQL execution failed: ${response.status} ${response.statusText}\n${errorText}`);
  }

  return response;
}

async function updateQuestOrdering() {
  console.log('🚀 Updating quest ordering to show latest quests first...');
  console.log(`📡 Connecting to: ${SUPABASE_URL}`);

  try {
    const sqlFile = join(__dirname, '..', 'fix_quest_ordering_latest_first.sql');
    const sql = readFileSync(sqlFile, 'utf8');
    
    console.log('⏳ Running quest ordering update...');
    
    await executeSQLDirect(sql);
    console.log('✅ Quest ordering updated successfully!');
    console.log('');
    console.log('Changes made:');
    console.log('1. Updated get_available_quests_for_new_user function');
    console.log('2. Changed ordering to prioritize latest quests first (created_at DESC)');
    console.log('3. Increased quest limit from 10 to 20 for better discovery');
    console.log('4. Updated fallback method in campaigns service');
    
  } catch (error) {
    console.error('❌ Quest ordering update failed:', error.message);
    process.exit(1);
  }
}

updateQuestOrdering();
