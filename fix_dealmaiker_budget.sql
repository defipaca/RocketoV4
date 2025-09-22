-- Fix dealmaiker quest budget points
-- The dealmaiker quest should have 500 points, not 100

-- First, let's check the current state
SELECT 
  c.id,
  c.title,
  c.budget_points,
  c.startup_id,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE c.title ILIKE '%dealmaiker%' OR sp.name ILIKE '%dealmaiker%';

-- Update the budget points to 500 for dealmaiker quest
UPDATE campaigns 
SET budget_points = 500
WHERE id = '34f31f07-f9f7-41ef-b782-506d4b6b9407';

-- Verify the update
SELECT 
  c.id,
  c.title,
  c.budget_points,
  c.startup_id,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE c.id = '34f31f07-f9f7-41ef-b782-506d4b6b9407';

-- Also check if there are any other campaigns with incorrect budget points
SELECT 
  c.id,
  c.title,
  c.budget_points,
  c.startup_id,
  sp.name as startup_name
FROM campaigns c
JOIN startup_profiles sp ON c.startup_id = sp.id
WHERE c.budget_points < 100 OR c.budget_points > 5000
ORDER BY c.budget_points;
