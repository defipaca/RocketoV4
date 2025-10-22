-- Fix WHYNESS quest URL - remove duplicate www.
-- Run this in your Supabase SQL Editor

-- First, let's see what we're fixing
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  sp.name as startup_name,
  t.id as task_id,
  t.title as task_title,
  t.instructions_md
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
JOIN tasks t ON c.id = t.campaign_id
WHERE t.instructions_md ILIKE '%www.www.%';

-- Fix the duplicate www. in task instructions
UPDATE tasks 
SET instructions_md = REPLACE(instructions_md, 'https://www.www.', 'https://www.')
WHERE instructions_md ILIKE '%www.www.%';

-- Verify the fix
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  sp.name as startup_name,
  t.id as task_id,
  t.title as task_title,
  t.instructions_md
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
JOIN tasks t ON c.id = t.campaign_id
WHERE t.instructions_md ILIKE '%whyness%' OR t.instructions_md ILIKE '%www.%';
