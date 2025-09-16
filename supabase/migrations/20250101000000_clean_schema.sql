/*
  # Clean Consolidated Schema - Rocketo MVP
  
  This replaces all previous migrations with a clean, working schema
*/

-- Drop existing tables if they exist (for clean reset)
DROP TABLE IF EXISTS mission_submissions CASCADE;
DROP TABLE IF EXISTS missions CASCADE;
DROP TABLE IF EXISTS redemptions CASCADE;
DROP TABLE IF EXISTS rewards CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS wallets CASCADE;
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS campaigns CASCADE;
DROP TABLE IF EXISTS startup_profiles CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS site_stats_cache CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;

-- Drop existing types
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS startup_status CASCADE;
DROP TYPE IF EXISTS campaign_status CASCADE;
DROP TYPE IF EXISTS task_type CASCADE;
DROP TYPE IF EXISTS proof_type CASCADE;
DROP TYPE IF EXISTS submission_status CASCADE;
DROP TYPE IF EXISTS transaction_type CASCADE;
DROP TYPE IF EXISTS redemption_status CASCADE;

-- Create enums
CREATE TYPE user_role AS ENUM ('community', 'startup_unverified', 'startup_verified', 'admin');
CREATE TYPE startup_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE campaign_status AS ENUM ('draft', 'published', 'closed');
CREATE TYPE task_type AS ENUM ('visit', 'signup', 'use_feature', 'ugc', 'share', 'referral', 'custom');
CREATE TYPE proof_type AS ENUM ('screenshot', 'link', 'text');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE transaction_type AS ENUM ('credit', 'debit');
CREATE TYPE redemption_status AS ENUM ('pending', 'fulfilled', 'cancelled');

-- User profiles table
CREATE TABLE user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, -- Clerk user ID
  role user_role NOT NULL DEFAULT 'community',
  username text,
  avatar_url text,
  og_badge boolean DEFAULT false,
  verified_socials jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Startup profiles table
CREATE TABLE startup_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id text NOT NULL, -- Clerk user ID
  name text NOT NULL,
  logo_url text,
  website text,
  description text,
  industry text, -- Industry category for filtering
  status startup_status NOT NULL DEFAULT 'pending',
  reviewed_by text, -- Clerk user ID
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(owner_user_id)
);

-- Campaigns table
CREATE TABLE campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid REFERENCES startup_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL,
  details_md text NOT NULL,
  budget_points integer NOT NULL CHECK (budget_points > 0),
  status campaign_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  closed_at timestamptz,
  end_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tasks table (simplified - no slots, no API verification)
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES campaigns(id) ON DELETE CASCADE,
  title text NOT NULL,
  type task_type NOT NULL,
  instructions_md text NOT NULL,
  reward_points integer NOT NULL CHECK (reward_points > 0),
  max_completions integer NOT NULL DEFAULT 1000 CHECK (max_completions > 0),
  requires_proof boolean NOT NULL DEFAULT true,
  proof_type proof_type,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Submissions table
CREATE TABLE submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  user_id text NOT NULL, -- Clerk user ID
  proof_url text,
  proof_text text,
  status submission_status NOT NULL DEFAULT 'pending',
  reviewed_by text, -- Clerk user ID
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(task_id, user_id),
  CHECK (proof_url IS NOT NULL OR proof_text IS NOT NULL)
);

-- Wallets table
CREATE TABLE wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, -- Clerk user ID
  points integer NOT NULL DEFAULT 0 CHECK (points >= 0),
  lifetime_points integer NOT NULL DEFAULT 0 CHECK (lifetime_points >= 0),
  cash_cents integer NOT NULL DEFAULT 0 CHECK (cash_cents >= 0),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Transactions table
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, -- Clerk user ID
  type transaction_type NOT NULL,
  points integer NOT NULL CHECK (points > 0),
  description text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Rewards table
CREATE TABLE rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  points_cost integer NOT NULL CHECK (points_cost > 0),
  cash_value_cents integer CHECK (cash_value_cents >= 0),
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  stock_quantity integer CHECK (stock_quantity >= 0),
  created_at timestamptz DEFAULT now()
);

-- Redemptions table
CREATE TABLE redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, -- Clerk user ID
  reward_id uuid REFERENCES rewards(id) ON DELETE CASCADE,
  points_cost integer NOT NULL CHECK (points_cost > 0),
  status redemption_status NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  fulfilled_at timestamptz
);

-- Subscriptions table
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid REFERENCES startup_profiles(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('active','canceled','incomplete','past_due','trialing')),
  plan_id text NOT NULL,
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Site stats cache table
CREATE TABLE site_stats_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_members integer NOT NULL DEFAULT 0,
  active_campaigns integer NOT NULL DEFAULT 0,
  verified_startups integer NOT NULL DEFAULT 0,
  total_rewards_paid integer NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_startup_profiles_owner ON startup_profiles(owner_user_id);
CREATE INDEX idx_startup_profiles_status ON startup_profiles(status);
CREATE INDEX idx_campaigns_startup ON campaigns(startup_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_published ON campaigns(published_at) WHERE status = 'published';
CREATE INDEX idx_tasks_campaign ON tasks(campaign_id);
CREATE INDEX idx_submissions_task ON submissions(task_id);
CREATE INDEX idx_submissions_user ON submissions(user_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_wallets_user ON wallets(user_id);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_redemptions_user ON redemptions(user_id);
CREATE INDEX idx_subscriptions_startup ON subscriptions(startup_id);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE startup_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_stats_cache ENABLE ROW LEVEL SECURITY;

-- Clerk authentication function
CREATE OR REPLACE FUNCTION get_clerk_user_id()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('request.headers.x-clerk-user-id', true);
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to avoid recursive policy lookups
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS(
    SELECT 1
    FROM user_profiles up
    WHERE up.user_id = get_clerk_user_id() AND up.role = 'admin'
  );
$$;

-- RLS Policies (using Clerk user IDs)
-- User profiles
CREATE POLICY "Users can read own profile" ON user_profiles
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all profiles" ON user_profiles
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Everyone can read user profiles for counting" ON user_profiles
  FOR SELECT TO public
  USING (true);

-- Startup profiles
CREATE POLICY "Owners can manage own startup" ON startup_profiles
  FOR ALL TO public
  USING (get_clerk_user_id() = owner_user_id);

CREATE POLICY "Everyone can read verified startups" ON startup_profiles
  FOR SELECT TO public
  USING (status = 'verified');

CREATE POLICY "Admins can read all startups" ON startup_profiles
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Admins can update startup status" ON startup_profiles
  FOR UPDATE TO public
  USING (is_admin());

-- Campaigns
CREATE POLICY "Startup owners can manage own campaigns" ON campaigns
  FOR ALL TO public
  USING (
    EXISTS (
      SELECT 1 FROM startup_profiles 
      WHERE id = startup_id AND owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Everyone can read published campaigns" ON campaigns
  FOR SELECT TO public
  USING (status = 'published');

CREATE POLICY "Admins can read all campaigns" ON campaigns
  FOR SELECT TO public
  USING (is_admin());

-- Tasks
CREATE POLICY "Campaign owners can manage tasks" ON tasks
  FOR ALL TO public
  USING (
    EXISTS (
      SELECT 1 FROM campaigns c
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE c.id = campaign_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Everyone can read published campaign tasks" ON tasks
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM campaigns 
      WHERE id = campaign_id AND status = 'published'
    )
  );

-- Submissions
CREATE POLICY "Users can manage own submissions" ON submissions
  FOR ALL TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Campaign owners can read submissions" ON submissions
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      JOIN campaigns c ON t.campaign_id = c.id
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE t.id = task_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Campaign owners can update submissions" ON submissions
  FOR UPDATE TO public
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      JOIN campaigns c ON t.campaign_id = c.id
      JOIN startup_profiles s ON c.startup_id = s.id
      WHERE t.id = task_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Admins can read all submissions" ON submissions
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Admins can update all submissions" ON submissions
  FOR UPDATE TO public
  USING (is_admin());

-- Wallets
CREATE POLICY "Users can read own wallet" ON wallets
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own wallet" ON wallets
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all wallets" ON wallets
  FOR SELECT TO public
  USING (is_admin());

-- Transactions
CREATE POLICY "Users can read own transactions" ON transactions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all transactions" ON transactions
  FOR SELECT TO public
  USING (is_admin());

-- Rewards
CREATE POLICY "Everyone can read active rewards" ON rewards
  FOR SELECT TO public
  USING (is_active = true);

CREATE POLICY "Admins can manage rewards" ON rewards
  FOR ALL TO public
  USING (is_admin());

-- Redemptions
CREATE POLICY "Users can read own redemptions" ON redemptions
  FOR SELECT TO public
  USING (get_clerk_user_id() = user_id);

CREATE POLICY "Users can insert own redemptions" ON redemptions
  FOR INSERT TO public
  WITH CHECK (get_clerk_user_id() = user_id);

CREATE POLICY "Admins can read all redemptions" ON redemptions
  FOR SELECT TO public
  USING (is_admin());

-- Subscriptions
CREATE POLICY "Startup owners can read their subscriptions" ON subscriptions
  FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM startup_profiles s
      WHERE s.id = subscriptions.startup_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

CREATE POLICY "Admins can read all subscriptions" ON subscriptions
  FOR SELECT TO public
  USING (is_admin());

CREATE POLICY "Startup owners can insert subscriptions" ON subscriptions
  FOR INSERT TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM startup_profiles s
      WHERE s.id = subscriptions.startup_id AND s.owner_user_id = get_clerk_user_id()
    )
  );

-- Site stats cache
CREATE POLICY "Everyone can read site stats" ON site_stats_cache
  FOR SELECT TO public
  USING (true);

-- Wallet functions
CREATE OR REPLACE FUNCTION credit_points_safe(
  p_user_id text,
  p_points integer,
  p_description text,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS void AS $$
BEGIN
  -- Insert transaction
  INSERT INTO transactions (user_id, type, points, description, metadata)
  VALUES (p_user_id, 'credit', p_points, p_description, p_metadata);
  
  -- Update wallet
  INSERT INTO wallets (user_id, points, lifetime_points)
  VALUES (p_user_id, p_points, p_points)
  ON CONFLICT (user_id)
  DO UPDATE SET
    points = wallets.points + p_points,
    lifetime_points = wallets.lifetime_points + p_points,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION debit_points_safe(
  p_user_id text,
  p_points integer,
  p_description text
)
RETURNS void AS $$
BEGIN
  -- Check if user has enough points
  IF NOT EXISTS (
    SELECT 1 FROM wallets 
    WHERE user_id = p_user_id AND points >= p_points
  ) THEN
    RAISE EXCEPTION 'Insufficient points';
  END IF;
  
  -- Insert transaction
  INSERT INTO transactions (user_id, type, points, description)
  VALUES (p_user_id, 'debit', p_points, p_description);
  
  -- Update wallet
  UPDATE wallets 
  SET points = points - p_points, updated_at = now()
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC functions for Clerk compatibility
CREATE OR REPLACE FUNCTION get_user_profile(p_user_id text)
RETURNS TABLE (
  id uuid,
  user_id text,
  role text,
  username text,
  avatar_url text,
  og_badge boolean,
  verified_socials jsonb,
  created_at timestamptz,
  updated_at timestamptz
) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT 
    up.id,
    up.user_id,
    up.role::text,
    up.username,
    up.avatar_url,
    up.og_badge,
    up.verified_socials,
    up.created_at,
    up.updated_at
  FROM user_profiles up
  WHERE up.user_id = p_user_id;
$$;

CREATE OR REPLACE FUNCTION get_startup_by_owner(p_user_id text)
RETURNS TABLE (
  id uuid,
  owner_user_id text,
  name text,
  logo_url text,
  website text,
  description text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT 
    sp.id,
    sp.owner_user_id,
    sp.name,
    sp.logo_url,
    sp.website,
    sp.description,
    sp.status::text,
    sp.created_at,
    sp.updated_at
  FROM startup_profiles sp
  WHERE sp.owner_user_id = p_user_id;
$$;

CREATE OR REPLACE FUNCTION create_startup_profile(
  p_owner_user_id text,
  p_name text,
  p_logo_url text,
  p_website text,
  p_description text,
  p_industry text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  owner_user_id text,
  name text,
  logo_url text,
  website text,
  description text,
  industry text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Create startup profile
  RETURN QUERY
  INSERT INTO startup_profiles (
    owner_user_id, name, logo_url, website, description, industry, status
  ) VALUES (
    p_owner_user_id, p_name, p_logo_url, p_website, p_description, p_industry, 'verified'
  )
  RETURNING
    startup_profiles.id,
    startup_profiles.owner_user_id,
    startup_profiles.name,
    startup_profiles.logo_url,
    startup_profiles.website,
    startup_profiles.description,
    startup_profiles.industry,
    startup_profiles.status::text,
    startup_profiles.created_at,
    startup_profiles.updated_at;
    
  -- Give startup initial trial points (500 points)
  PERFORM credit_points_safe(
    p_owner_user_id,
    500,
    'Startup trial points - Welcome to Rocketo!',
    '{"type": "startup_trial_points", "startup_name": "' || p_name || '"}'
  );
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_clerk_user_id() TO public;
GRANT EXECUTE ON FUNCTION is_admin() TO public;
GRANT EXECUTE ON FUNCTION credit_points_safe(text, integer, text, jsonb) TO public;
GRANT EXECUTE ON FUNCTION debit_points_safe(text, integer, text) TO public;
GRANT EXECUTE ON FUNCTION get_user_profile(text) TO public;
GRANT EXECUTE ON FUNCTION get_startup_by_owner(text) TO public;
GRANT EXECUTE ON FUNCTION create_startup_profile(text, text, text, text, text, text) TO public;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
