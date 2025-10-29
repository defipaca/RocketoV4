# 🧹 Test Data Cleanup Guide

## Overview
This guide helps you clean up any test quests/campaigns that were created during development and testing.

## Method 1: Automated Script (Recommended)

### Prerequisites
1. Set your Supabase credentials:
```bash
export VITE_SUPABASE_URL="your-supabase-url"
export VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### Run the cleanup script
```bash
node cleanup_test_quests.js
```

The script will:
- Find all campaigns with "test" in the title (case-insensitive)
- Delete associated tasks and submissions
- Delete the test campaigns
- Report what was cleaned up

## Method 2: Manual Cleanup via Supabase Dashboard

### Step 1: Access Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to the Table Editor
3. Go to the `campaigns` table

### Step 2: Find Test Campaigns
1. Look for campaigns with titles containing:
   - "test"
   - "Test" 
   - "TEST"
   - "Test Quest"
   - "Test Campaign"
   - Any other test-related names

### Step 3: Delete Test Data
1. **Delete associated tasks first:**
   - Go to the `tasks` table
   - Filter by `campaign_id` matching the test campaign IDs
   - Delete these tasks

2. **Delete associated submissions:**
   - Go to the `submissions` table
   - Filter by `task_id` matching the deleted task IDs
   - Delete these submissions

3. **Delete test campaigns:**
   - Go back to the `campaigns` table
   - Delete the test campaigns

### Step 4: Verify Cleanup
1. Check that no test data remains
2. Verify that production data is intact
3. Test the quest creation flow to ensure it works

## Method 3: SQL Commands (Advanced)

If you prefer to run SQL directly:

```sql
-- 1. Find test campaigns
SELECT id, title, created_at FROM campaigns 
WHERE title ILIKE '%test%' OR title ILIKE '%Test%' OR title ILIKE '%TEST%';

-- 2. Delete associated tasks (replace with actual campaign IDs)
DELETE FROM tasks 
WHERE campaign_id IN (
  SELECT id FROM campaigns 
  WHERE title ILIKE '%test%' OR title ILIKE '%Test%' OR title ILIKE '%TEST%'
);

-- 3. Delete associated submissions
DELETE FROM submissions 
WHERE task_id IN (
  SELECT id FROM tasks 
  WHERE campaign_id IN (
    SELECT id FROM campaigns 
    WHERE title ILIKE '%test%' OR title ILIKE '%Test%' OR title ILIKE '%TEST%'
  )
);

-- 4. Delete test campaigns
DELETE FROM campaigns 
WHERE title ILIKE '%test%' OR title ILIKE '%Test%' OR title ILIKE '%TEST%';
```

## What to Look For

### Test Campaign Titles
- "Test Quest"
- "Test Campaign" 
- "Test Cash Quest"
- "Test Points Quest"
- "Test Distribution Quest"
- Any campaign with "test" in the name

### Test Startup Profiles
- "Test Startup"
- "Test Company"
- Any startup profile with "test" in the name

## Safety Notes

⚠️ **Important:**
- Always backup your database before running cleanup
- Double-check that you're only deleting test data
- Verify that production campaigns are not affected
- Test the application after cleanup to ensure everything works

## Verification

After cleanup, verify:
1. ✅ No test campaigns in the campaigns table
2. ✅ No orphaned tasks or submissions
3. ✅ Quest creation flow works correctly
4. ✅ Production data is intact
5. ✅ Application functions normally

## Need Help?

If you encounter any issues:
1. Check the Supabase logs for errors
2. Verify your database permissions
3. Ensure you're connected to the correct project
4. Contact support if needed

---

**Remember:** It's better to be cautious and double-check before deleting anything from production!
