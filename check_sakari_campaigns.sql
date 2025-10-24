-- Check how many campaigns sakari360+ created
-- This will help us understand if the 1 quest limit is being enforced

-- First, let's find the startup profile for sakari360+
SELECT 
  sp.id as startup_id,
  sp.name as startup_name,
  sp.owner_id,
  sp.status as startup_status,
  sp.created_at as startup_created_at
FROM startup_profiles sp
WHERE sp.name ILIKE '%sakari%' 
   OR sp.name ILIKE '%360%'
   OR sp.owner_id::text ILIKE '%sakari%'
ORDER BY sp.created_at DESC;

-- Then check how many campaigns they created
WITH sakari_startup AS (
  SELECT id, name, owner_id
  FROM startup_profiles 
  WHERE name ILIKE '%sakari%' 
     OR name ILIKE '%360%'
     OR owner_id::text ILIKE '%sakari%'
  LIMIT 1
)
SELECT 
  c.id as campaign_id,
  c.title as campaign_title,
  c.status as campaign_status,
  c.created_at as campaign_created_at,
  c.budget_points,
  ss.name as startup_name
FROM campaigns c
JOIN sakari_startup ss ON c.startup_id = ss.id
ORDER BY c.created_at DESC;

-- Check if there are any subscription records for this startup
WITH sakari_startup AS (
  SELECT id, name, owner_id
  FROM startup_profiles 
  WHERE name ILIKE '%sakari%' 
     OR name ILIKE '%360%'
     OR owner_id::text ILIKE '%sakari%'
  LIMIT 1
)
SELECT 
  s.id as subscription_id,
  s.plan_id,
  s.status as subscription_status,
  s.created_at as subscription_created_at,
  ss.name as startup_name
FROM subscriptions s
JOIN sakari_startup ss ON s.startup_id = ss.id
ORDER BY s.created_at DESC;
