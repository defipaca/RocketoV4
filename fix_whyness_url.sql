-- Fix WHYNESS quest URL - remove duplicate www.
-- This script finds and fixes the WHYNESS quest that has www.www. in the URL

-- First, let's find the WHYNESS quest
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.startup_id,
  sp.name as startup_name,
  t.id as task_id,
  t.title as task_title,
  t.instructions_md
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
JOIN tasks t ON c.id = t.campaign_id
WHERE 
  c.title ILIKE '%whyness%' 
  OR sp.name ILIKE '%whyness%'
  OR t.instructions_md ILIKE '%whyness%'
  OR t.instructions_md ILIKE '%www.www.%';

-- Update the task instructions to fix the duplicate www.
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
WHERE 
  c.title ILIKE '%whyness%' 
  OR sp.name ILIKE '%whyness%'
  OR t.instructions_md ILIKE '%whyness%';
