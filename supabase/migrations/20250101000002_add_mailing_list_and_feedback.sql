-- Add mailing list table
CREATE TABLE IF NOT EXISTS mailing_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  source text NOT NULL DEFAULT 'website', -- 'website', 'campaign', 'subscription'
  campaign_id uuid REFERENCES campaigns(id) ON DELETE SET NULL,
  user_id text, -- Clerk user ID if they have an account
  subscribed_at timestamptz DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  metadata jsonb DEFAULT '{}'
);

-- Add beta feedback table
CREATE TABLE IF NOT EXISTS beta_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text, -- Clerk user ID if they have an account
  email text, -- Email if no account
  type text NOT NULL CHECK (type IN ('bug', 'feature', 'general', 'rating')),
  title text NOT NULL,
  description text NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved', 'dismissed')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add indexes
CREATE INDEX idx_mailing_list_email ON mailing_list(email);
CREATE INDEX idx_mailing_list_source ON mailing_list(source);
CREATE INDEX idx_mailing_list_campaign ON mailing_list(campaign_id);
CREATE INDEX idx_mailing_list_active ON mailing_list(is_active);

CREATE INDEX idx_beta_feedback_type ON beta_feedback(type);
CREATE INDEX idx_beta_feedback_status ON beta_feedback(status);
CREATE INDEX idx_beta_feedback_priority ON beta_feedback(priority);
CREATE INDEX idx_beta_feedback_created ON beta_feedback(created_at);

-- Enable RLS
ALTER TABLE mailing_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies for mailing_list
CREATE POLICY "Anyone can subscribe to mailing list" ON mailing_list
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all mailing list entries" ON mailing_list
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.jwt() ->> 'sub' 
      AND role = 'admin'
    )
  );

-- RLS Policies for beta_feedback
CREATE POLICY "Anyone can submit feedback" ON beta_feedback
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all feedback" ON beta_feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.jwt() ->> 'sub' 
      AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update feedback" ON beta_feedback
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.jwt() ->> 'sub' 
      AND role = 'admin'
    )
  );
