-- Add custom rewards and email collection support to campaigns
-- This migration adds fields to support custom rewards and email collection for quests

-- Add custom reward fields to campaigns table
ALTER TABLE campaigns 
ADD COLUMN IF NOT EXISTS custom_reward_title text,
ADD COLUMN IF NOT EXISTS custom_reward_description text,
ADD COLUMN IF NOT EXISTS collect_emails boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS email_collection_purpose text;

-- Add email field to submissions table for custom reward campaigns
ALTER TABLE submissions 
ADD COLUMN IF NOT EXISTS participant_email text;

-- Create a separate table to track collected emails for campaigns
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

-- Enable RLS for the new table
ALTER TABLE campaign_email_collections ENABLE ROW LEVEL SECURITY;

-- RLS policies for campaign_email_collections
CREATE POLICY "Campaign owners can view collected emails" ON campaign_email_collections
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE c.id = campaign_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Users can insert their own email collection" ON campaign_email_collections
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can view all email collections" ON campaign_email_collections
  FOR SELECT TO public
  USING (is_admin());

-- Add comments for documentation
COMMENT ON COLUMN campaigns.custom_reward_title IS 'Title of the custom reward offered (e.g., "OG Access", "Early Bird Discount")';
COMMENT ON COLUMN campaigns.custom_reward_description IS 'Description of what the custom reward includes';
COMMENT ON COLUMN campaigns.collect_emails IS 'Whether this campaign should collect participant emails for custom reward delivery';
COMMENT ON COLUMN campaigns.email_collection_purpose IS 'Purpose for collecting emails (e.g., "Send exclusive access", "Deliver discount codes")';
COMMENT ON COLUMN submissions.participant_email IS 'Email address provided by participant for custom reward delivery';
COMMENT ON TABLE campaign_email_collections IS 'Tracks emails collected from participants for custom reward campaigns';
