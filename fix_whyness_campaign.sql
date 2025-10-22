-- Fix WHYNESS campaign description URL - remove duplicate www.
-- This fixes the main campaign description, not just the task instructions

-- First, let's see what we're fixing in campaigns
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.details_md,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE 
  c.details_md ILIKE '%www.www.%' 
  OR c.title ILIKE '%whyness%'
  OR sp.name ILIKE '%whyness%';

-- Fix the duplicate www. in campaign details
UPDATE campaigns 
SET details_md = REPLACE(details_md, 'https://www.www.', 'https://www.')
WHERE details_md ILIKE '%www.www.%';

-- Also fix the campaign summary if it has the issue
UPDATE campaigns 
SET summary = REPLACE(summary, 'https://www.www.', 'https://www.')
WHERE summary ILIKE '%www.www.%';

-- Verify the fix
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.summary,
  c.details_md,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE 
  c.title ILIKE '%whyness%' 
  OR sp.name ILIKE '%whyness%'
  OR c.details_md ILIKE '%whyness%';
