-- Add industry column to startup_profiles table
ALTER TABLE startup_profiles ADD COLUMN IF NOT EXISTS industry text;

-- Update existing profiles with industry data based on their names/descriptions
-- You can run this manually in the Supabase SQL editor

-- Example updates (replace with actual profile IDs and names):
-- UPDATE startup_profiles SET industry = 'Fintech' WHERE name ILIKE '%fintech%' OR name ILIKE '%finance%' OR name ILIKE '%banking%';
-- UPDATE startup_profiles SET industry = 'Blockchain/Crypto' WHERE name ILIKE '%crypto%' OR name ILIKE '%blockchain%';
-- UPDATE startup_profiles SET industry = 'AI/ML' WHERE name ILIKE '%ai%' OR name ILIKE '%machine learning%' OR name ILIKE '%artificial intelligence%';
-- UPDATE startup_profiles SET industry = 'Healthcare' WHERE name ILIKE '%health%' OR name ILIKE '%medical%';
-- UPDATE startup_profiles SET industry = 'Education' WHERE name ILIKE '%education%' OR name ILIKE '%learn%' OR name ILIKE '%edu%';
-- UPDATE startup_profiles SET industry = 'Gaming' WHERE name ILIKE '%game%' OR name ILIKE '%gaming%';
-- UPDATE startup_profiles SET industry = 'Social Media' WHERE name ILIKE '%social%';
-- UPDATE startup_profiles SET industry = 'E-commerce' WHERE name ILIKE '%ecommerce%' OR name ILIKE '%e-commerce%';
-- UPDATE startup_profiles SET industry = 'SaaS' WHERE name ILIKE '%saas%' OR name ILIKE '%software%';
-- UPDATE startup_profiles SET industry = 'Technology' WHERE industry IS NULL; -- Default for remaining profiles
