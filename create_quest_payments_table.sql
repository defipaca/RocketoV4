-- Create quest_payments table to track cash quest payments
CREATE TABLE IF NOT EXISTS quest_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  stripe_session_id TEXT NOT NULL UNIQUE,
  amount_paid INTEGER NOT NULL, -- Amount in cents
  currency TEXT NOT NULL DEFAULT 'usd',
  payment_status TEXT NOT NULL DEFAULT 'pending', -- pending, completed, failed, refunded
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_quest_payments_campaign_id ON quest_payments(campaign_id);
CREATE INDEX IF NOT EXISTS idx_quest_payments_stripe_session_id ON quest_payments(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_quest_payments_payment_status ON quest_payments(payment_status);

-- Add RLS policies
ALTER TABLE quest_payments ENABLE ROW LEVEL SECURITY;

-- Policy to allow startups to view their own quest payments
CREATE POLICY "Startups can view their own quest payments" ON quest_payments
  FOR SELECT USING (
    campaign_id IN (
      SELECT id FROM campaigns 
      WHERE startup_id IN (
        SELECT id FROM startup_profiles 
        WHERE owner_user_id = auth.uid()
      )
    )
  );

-- Policy to allow service role to insert/update quest payments
CREATE POLICY "Service role can manage quest payments" ON quest_payments
  FOR ALL USING (auth.role() = 'service_role');

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_quest_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER quest_payments_updated_at
  BEFORE UPDATE ON quest_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_quest_payments_updated_at();

-- Add comment
COMMENT ON TABLE quest_payments IS 'Tracks payments for cash quests to ensure quests only go live after successful payment';
COMMENT ON COLUMN quest_payments.amount_paid IS 'Amount paid in cents (e.g., 500 = $5.00)';
COMMENT ON COLUMN quest_payments.payment_status IS 'Status of the payment: pending, completed, failed, refunded';
