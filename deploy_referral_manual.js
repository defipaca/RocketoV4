#!/usr/bin/env node

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Manual Referral System Deployment\n');

console.log('📋 MANUAL DEPLOYMENT INSTRUCTIONS:');
console.log('');
console.log('1️⃣ Go to your Supabase Dashboard: https://supabase.com/dashboard');
console.log('2️⃣ Navigate to: Your Project → SQL Editor');
console.log('3️⃣ Copy and paste the following SQL:');
console.log('');
console.log('=' .repeat(80));

const migrationPath = join(__dirname, 'supabase/migrations/20250101000005_add_referral_system.sql');
const migrationSQL = readFileSync(migrationPath, 'utf8');

console.log(migrationSQL);

console.log('=' .repeat(80));
console.log('');
console.log('4️⃣ Click "Run" to execute the SQL');
console.log('5️⃣ You should see "Success" messages');
console.log('6️⃣ Your referral system will be fully functional!');
console.log('');
console.log('🎯 WHAT THIS CREATES:');
console.log('   ✅ referrals table - tracks all referral relationships');
console.log('   ✅ referral_codes table - manages unique codes per user');
console.log('   ✅ generate_referral_code() - creates unique codes');
console.log('   ✅ create_user_referral_code() - gets/creates user codes');
console.log('   ✅ process_referral_signup() - handles signup + points');
console.log('   ✅ track_referral_click() - tracks link clicks');
console.log('   ✅ get_user_referral_stats() - retrieves user stats');
console.log('   ✅ RLS policies for security');
console.log('   ✅ Performance indexes');
console.log('');
console.log('💰 POINTS SYSTEM:');
console.log('   🎁 Referrer gets: 500 points');
console.log('   🎁 New user gets: 250 points');
console.log('   📊 All tracked in real-time');
console.log('');
console.log('After running this SQL, your referral system will work end-to-end!');
