-- Add email fields to user profiles and populate existing data
-- This migration adds email fields and attempts to populate them from Clerk data

-- Add email field to user_profiles table
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS email text,
ADD COLUMN IF NOT EXISTS display_name text;

-- Add email field to startup_profiles table (for owner email)
ALTER TABLE startup_profiles 
ADD COLUMN IF NOT EXISTS owner_email text;

-- Add participant_email field to submissions table (for custom rewards)
ALTER TABLE submissions 
ADD COLUMN IF NOT EXISTS participant_email text;

-- Add custom reward fields to campaigns table
ALTER TABLE campaigns 
ADD COLUMN IF NOT EXISTS custom_reward_title text,
ADD COLUMN IF NOT EXISTS custom_reward_description text,
ADD COLUMN IF NOT EXISTS collect_emails boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS email_collection_purpose text;

-- Create campaign_email_collections table for tracking collected emails
CREATE TABLE IF NOT EXISTS campaign_email_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id text NOT NULL, -- Clerk user ID
  email text NOT NULL,
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  collected_at timestamptz DEFAULT now(),
  UNIQUE(campaign_id, user_id) -- One email per user per campaign
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_campaign_email_collections_campaign ON campaign_email_collections(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_email_collections_user ON campaign_email_collections(user_id);
CREATE INDEX IF NOT EXISTS idx_campaign_email_collections_email ON campaign_email_collections(email);

-- RLS is disabled globally, so no policies needed

-- Helper functions not needed since RLS is disabled

-- Create a function to help with email population (this will be called from the application)
CREATE OR REPLACE FUNCTION update_user_email(user_clerk_id text, user_email text, user_display_name text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update user_profiles with email
  UPDATE user_profiles 
  SET email = user_email, display_name = user_display_name
  WHERE user_id = user_clerk_id;
  
  -- Update startup_profiles with owner email
  UPDATE startup_profiles 
  SET owner_email = user_email
  WHERE owner_user_id = user_clerk_id;
END;
$$;

-- Create a function to get user email by clerk ID (for admin use)
CREATE OR REPLACE FUNCTION get_user_email_by_clerk_id(user_clerk_id text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_email text;
BEGIN
  SELECT email INTO user_email
  FROM user_profiles 
  WHERE user_id = user_clerk_id;
  
  RETURN user_email;
END;
$$;

-- Create a view to show user data with emails for admin dashboard
CREATE OR REPLACE VIEW admin_user_data AS
SELECT 
  up.id,
  up.user_id as clerk_user_id,
  up.email,
  up.display_name,
  up.username,
  up.role,
  up.avatar_url,
  up.og_badge,
  up.created_at,
  up.updated_at,
  -- Count submissions
  (SELECT COUNT(*) FROM submissions s WHERE s.user_id = up.user_id) as total_submissions,
  -- Count approved submissions
  (SELECT COUNT(*) FROM submissions s WHERE s.user_id = up.user_id AND s.status = 'approved') as approved_submissions,
  -- Wallet balance
  COALESCE(w.points, 0) as wallet_points,
  COALESCE(w.lifetime_points, 0) as lifetime_points
FROM user_profiles up
LEFT JOIN wallets w ON w.user_id = up.user_id
ORDER BY up.created_at DESC;

-- Create a view to show submission data with user emails
CREATE OR REPLACE VIEW admin_submission_data AS
SELECT 
  s.id as submission_id,
  s.user_id as clerk_user_id,
  up.email as user_email,
  up.display_name as user_display_name,
  s.task_id,
  t.title as task_title,
  c.title as campaign_title,
  sp.name as startup_name,
  s.proof_url,
  s.proof_text,
  s.participant_email,
  s.status,
  s.reviewed_by,
  s.review_note,
  s.created_at as submitted_at,
  s.reviewed_at,
  t.reward_points
FROM submissions s
LEFT JOIN user_profiles up ON up.user_id = s.user_id
LEFT JOIN tasks t ON t.id = s.task_id
LEFT JOIN campaigns c ON c.id = t.campaign_id
LEFT JOIN startup_profiles sp ON sp.id = c.startup_id
ORDER BY s.created_at DESC;

-- Add comments for documentation
COMMENT ON COLUMN user_profiles.email IS 'User email address from Clerk authentication';
COMMENT ON COLUMN user_profiles.display_name IS 'User display name from Clerk authentication';
COMMENT ON COLUMN startup_profiles.owner_email IS 'Startup owner email address from Clerk authentication';
COMMENT ON FUNCTION update_user_email IS 'Updates user email in both user_profiles and startup_profiles tables';
COMMENT ON FUNCTION get_user_email_by_clerk_id IS 'Retrieves user email by Clerk user ID';
COMMENT ON VIEW admin_user_data IS 'Admin view showing user data with emails and statistics';
COMMENT ON VIEW admin_submission_data IS 'Admin view showing submission data with user emails and campaign details';
