-- Check the actual subscriptions table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'subscriptions' 
ORDER BY ordinal_position;

-- Show all current OG lifetime subscriptions
SELECT * FROM subscriptions WHERE plan_id = 'og_lifetime';
