-- Fix campaigns budget_points constraint to allow 0 for cash quests
-- Cash quests have budget_points = 0 because they don't use points

-- Drop the existing constraint
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_budget_points_check;

-- Add new constraint that allows 0 or positive values
ALTER TABLE campaigns ADD CONSTRAINT campaigns_budget_points_check 
  CHECK (budget_points >= 0);

-- Also update tasks reward_points constraint to allow 0 for cash quests
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_reward_points_check;

ALTER TABLE tasks ADD CONSTRAINT tasks_reward_points_check 
  CHECK (reward_points >= 0);

-- Verify the changes
SELECT 'budget_points constraint updated' as status;
SELECT 'reward_points constraint updated' as status;
