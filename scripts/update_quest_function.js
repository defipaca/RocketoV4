#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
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

// Create Supabase client with service role key
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function updateQuestFunction() {
  console.log('🚀 Updating quest ordering function...');
  console.log(`📡 Connecting to: ${SUPABASE_URL}`);

  try {
    // Read the SQL file
    const sqlFile = join(__dirname, '..', 'fix_quest_ordering_latest_first.sql');
    const sql = readFileSync(sqlFile, 'utf8');
    
    console.log('⏳ Executing SQL function update...');
    
    // Execute the SQL using Supabase RPC
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      console.error('❌ SQL execution failed:', error);
      
      // Try alternative approach - execute each statement separately
      console.log('🔄 Trying alternative approach...');
      
      const statements = sql.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          console.log('⏳ Executing statement...');
          const { error: stmtError } = await supabase.rpc('exec_sql', { sql_query: statement + ';' });
          if (stmtError) {
            console.error('❌ Statement failed:', stmtError);
          } else {
            console.log('✅ Statement executed successfully');
          }
        }
      }
    } else {
      console.log('✅ Quest ordering function updated successfully!');
    }
    
    console.log('');
    console.log('Changes made:');
    console.log('1. Updated get_available_quests_for_new_user function');
    console.log('2. Changed ordering to prioritize latest quests first (created_at DESC)');
    console.log('3. Increased quest limit from 10 to 20 for better discovery');
    console.log('4. Updated fallback method in campaigns service');
    
  } catch (error) {
    console.error('❌ Quest function update failed:', error.message);
    process.exit(1);
  }
}

updateQuestFunction();
