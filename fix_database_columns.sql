-- Fix database columns that are missing
-- This will add the missing columns that the code expects

-- Add metadata column to tasks table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'tasks' AND column_name = 'metadata') THEN
        ALTER TABLE tasks ADD COLUMN metadata JSONB DEFAULT '{}';
    END IF;
END $$;

-- Add max_participants column to campaigns table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'campaigns' AND column_name = 'max_participants') THEN
        ALTER TABLE campaigns ADD COLUMN max_participants INTEGER DEFAULT 100;
    END IF;
END $$;

-- Add distribution_method column to campaigns table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'campaigns' AND column_name = 'distribution_method') THEN
        ALTER TABLE campaigns ADD COLUMN distribution_method TEXT DEFAULT 'fcfs';
    END IF;
END $$;

-- Check what columns exist now
SELECT 'Tasks table columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tasks' 
ORDER BY ordinal_position;

SELECT 'Campaigns table columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'campaigns' 
ORDER BY ordinal_position;

SELECT 'Database columns fixed!' as message;
