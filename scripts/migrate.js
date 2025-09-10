#!/usr/bin/env node

import { readFileSync, readdirSync } from 'fs';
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

async function runMigrations() {
  console.log('🚀 Starting database migrations...');
  console.log(`📡 Connecting to: ${SUPABASE_URL}`);

  const migrationsDir = join(__dirname, '..', 'supabase', 'migrations');
  
  try {
    const migrationFiles = readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();

    console.log(`📁 Found ${migrationFiles.length} migration files`);

    for (const file of migrationFiles) {
      console.log(`⏳ Running migration: ${file}`);
      
      const filePath = join(migrationsDir, file);
      const sql = readFileSync(filePath, 'utf8');
      
      try {
        await executeSQLDirect(sql);
        console.log(`✅ Completed migration: ${file}`);
      } catch (error) {
        console.error(`❌ Failed to run migration ${file}:`, error.message);
        
        // Try to continue with other migrations
        console.log('⚠️  Continuing with remaining migrations...');
      }
    }

    console.log('🎉 Migration process completed!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Check your Supabase dashboard to verify tables were created');
    console.log('2. Restart your development server: npm run dev');
    console.log('3. Your app should now connect to the database properly');
    
  } catch (error) {
    console.error('❌ Migration process failed:', error.message);
    console.log('');
    console.log('Troubleshooting:');
    console.log('1. Verify your SUPABASE_SERVICE_ROLE_KEY is correct');
    console.log('2. Check that your Supabase project is active');
    console.log('3. Try running the SQL manually in Supabase SQL Editor');
    process.exit(1);
  }
}

runMigrations();