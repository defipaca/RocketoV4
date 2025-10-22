-- Fix Pistah AI quest - add missing link
-- This adds the Pistah AI sign-in link to the quest

-- First, let's find the Pistah AI quest
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.details_md,
  sp.name as startup_name,
  t.id as task_id,
  t.title as task_title,
  t.instructions_md
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
JOIN tasks t ON c.id = t.campaign_id
WHERE 
  c.title ILIKE '%pistah%' 
  OR sp.name ILIKE '%pistah%'
  OR t.instructions_md ILIKE '%pistah%'
  OR c.details_md ILIKE '%pistah%';

-- Update the campaign details to include the Pistah AI link
UPDATE campaigns 
SET details_md = details_md || E'\n\n**🔗 Sign up for Pistah AI:**\n[Click here to sign up](https://ielts.pistah.live/sign-in?redirect_url=https%3A%2F%2Fielts.pistah.live%2F)\n\n**Steps:**\n1. Click the link above\n2. Create an account\n3. Complete the onboarding process\n4. Return here and click "Start Task" to claim your reward!'
WHERE 
  title ILIKE '%pistah%' 
  OR details_md ILIKE '%pistah%';

-- Also update task instructions if they exist
UPDATE tasks 
SET instructions_md = instructions_md || E'\n\n**🔗 Sign up for Pistah AI:**\n[Click here to sign up](https://ielts.pistah.live/sign-in?redirect_url=https%3A%2F%2Fielts.pistah.live%2F)\n\n**Steps:**\n1. Click the link above\n2. Create an account\n3. Complete the onboarding process\n4. Return here and click "Start Task" to claim your reward!'
WHERE 
  instructions_md ILIKE '%pistah%'
  OR title ILIKE '%pistah%';

-- Verify the fix
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.details_md,
  sp.name as startup_name,
  t.id as task_id,
  t.title as task_title,
  t.instructions_md
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
JOIN tasks t ON c.id = t.campaign_id
WHERE 
  c.title ILIKE '%pistah%' 
  OR sp.name ILIKE '%pistah%'
  OR t.instructions_md ILIKE '%pistah%'
  OR c.details_md ILIKE '%pistah%';
