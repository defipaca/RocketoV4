-- Create quest_payments table to track quest payment transactions
CREATE TABLE IF NOT EXISTS quest_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  stripe_session_id TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT,
  startup_id UUID NOT NULL REFERENCES startup_profiles(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  quest_title TEXT NOT NULL,
  reward_amount INTEGER NOT NULL,
  max_participants INTEGER NOT NULL,
  total_amount_dollars DECIMAL(10,2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_quest_payments_startup_id ON quest_payments(startup_id);
CREATE INDEX IF NOT EXISTS idx_quest_payments_stripe_session_id ON quest_payments(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_quest_payments_payment_status ON quest_payments(payment_status);

-- Add RLS policies
ALTER TABLE quest_payments ENABLE ROW LEVEL SECURITY;

-- Policy to allow startups to view their own quest payments
CREATE POLICY "Startups can view their own quest payments" ON quest_payments
  FOR SELECT USING (
    startup_id IN (
      SELECT id FROM startup_profiles 
      WHERE owner_user_id = auth.uid()
    )
  );

-- Policy to allow service role to insert quest payments (for webhook)
CREATE POLICY "Service role can insert quest payments" ON quest_payments
  FOR INSERT WITH CHECK (true);

-- Policy to allow service role to update quest payments (for webhook)
CREATE POLICY "Service role can update quest payments" ON quest_payments
  FOR UPDATE USING (true);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_quest_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_quest_payments_updated_at
  BEFORE UPDATE ON quest_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_quest_payments_updated_at();
