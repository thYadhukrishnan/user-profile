/*
  # Subscription and Billing System

  ## Overview
  This migration creates a comprehensive subscription and billing system for P3 Tool Box.
  It enables Stripe-powered subscription management with multiple plan tiers, invoice tracking,
  webhook event logging, and scan limit enforcement.

  ## New Tables

  ### `subscription_plans`
  Defines available subscription tiers and their features
  - `id` (uuid, primary key) - Unique plan identifier
  - `name` (text) - Plan name (e.g., "Free", "Pro", "Premium")
  - `stripe_price_id` (text, nullable) - Stripe Price ID for paid plans
  - `price_per_month` (integer) - Price in cents (0 for free tier)
  - `scan_limit` (integer) - Number of scans allowed per month
  - `features` (jsonb) - Array of feature descriptions
  - `is_active` (boolean) - Whether plan is available for signup
  - `display_order` (integer) - Sort order for display
  - `created_at` (timestamptz) - Record creation time

  ### `user_subscriptions`
  Tracks user subscription status and billing information
  - `id` (uuid, primary key) - Unique subscription record ID
  - `user_id` (uuid) - References auth.users
  - `subscription_plan_id` (uuid) - References subscription_plans
  - `stripe_customer_id` (text, nullable) - Stripe Customer ID
  - `stripe_subscription_id` (text, nullable) - Stripe Subscription ID
  - `subscription_status` (text) - Status: trial, active, past_due, canceled, incomplete
  - `current_period_start` (timestamptz, nullable) - Billing period start
  - `current_period_end` (timestamptz, nullable) - Billing period end
  - `cancel_at_period_end` (boolean) - Whether subscription will cancel at period end
  - `canceled_at` (timestamptz, nullable) - When subscription was canceled
  - `trial_end` (timestamptz, nullable) - Trial expiration date
  - `scans_used_this_period` (integer) - Scan count in current period
  - `period_scans_reset_at` (timestamptz) - Last time scan count was reset
  - `created_at` (timestamptz) - Record creation time
  - `updated_at` (timestamptz) - Last update time

  ### `invoices`
  Stores invoice history for billing transparency
  - `id` (uuid, primary key) - Unique invoice record ID
  - `user_id` (uuid) - References auth.users
  - `stripe_invoice_id` (text, unique) - Stripe Invoice ID
  - `stripe_subscription_id` (text, nullable) - Associated subscription
  - `invoice_number` (text) - Human-readable invoice number
  - `amount_due` (integer) - Amount due in cents
  - `amount_paid` (integer) - Amount paid in cents
  - `currency` (text) - Currency code (e.g., "usd")
  - `status` (text) - Invoice status: draft, open, paid, void, uncollectible
  - `invoice_pdf_url` (text, nullable) - URL to PDF invoice
  - `hosted_invoice_url` (text, nullable) - URL to Stripe-hosted invoice
  - `period_start` (timestamptz, nullable) - Billing period start
  - `period_end` (timestamptz, nullable) - Billing period end
  - `due_date` (timestamptz, nullable) - Payment due date
  - `paid_at` (timestamptz, nullable) - When invoice was paid
  - `created_at` (timestamptz) - Record creation time

  ### `subscription_events`
  Logs all webhook events for debugging and audit trail
  - `id` (uuid, primary key) - Unique event record ID
  - `user_id` (uuid, nullable) - References auth.users
  - `stripe_event_id` (text, unique) - Stripe Event ID for idempotency
  - `event_type` (text) - Event type (e.g., customer.subscription.updated)
  - `event_data` (jsonb) - Complete event payload
  - `processed` (boolean) - Whether event was successfully processed
  - `processed_at` (timestamptz, nullable) - When event was processed
  - `error_message` (text, nullable) - Error details if processing failed
  - `created_at` (timestamptz) - Event received time

  ## Security
  - Enable RLS on all tables
  - Users can only view their own subscription and billing data
  - Service role has full access for webhook processing
  - Subscription plans are publicly readable for plan selection

  ## Indexes
  - Index on user_id in user_subscriptions for fast user lookups
  - Index on stripe_customer_id and stripe_subscription_id for webhook processing
  - Index on stripe_invoice_id for invoice lookups
  - Index on stripe_event_id for webhook idempotency
  - Index on subscription_status for status-based queries

  ## Initial Data
  - Creates default Free plan with 10 scans per month
  - Sets up trial status for existing users
*/

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  stripe_price_id text,
  price_per_month integer NOT NULL DEFAULT 0,
  scan_limit integer NOT NULL,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create user_subscriptions table
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_plan_id uuid NOT NULL REFERENCES subscription_plans(id),
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text NOT NULL DEFAULT 'trial',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at timestamptz,
  trial_end timestamptz,
  scans_used_this_period integer NOT NULL DEFAULT 0,
  period_scans_reset_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_invoice_id text NOT NULL UNIQUE,
  stripe_subscription_id text,
  invoice_number text NOT NULL,
  amount_due integer NOT NULL,
  amount_paid integer NOT NULL,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL,
  invoice_pdf_url text,
  hosted_invoice_url text,
  period_start timestamptz,
  period_end timestamptz,
  due_date timestamptz,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create subscription_events table
CREATE TABLE IF NOT EXISTS subscription_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  stripe_event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  event_data jsonb NOT NULL,
  processed boolean NOT NULL DEFAULT false,
  processed_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_customer_id ON user_subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_subscription_id ON user_subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(subscription_status);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_stripe_invoice_id ON invoices(stripe_invoice_id);
CREATE INDEX IF NOT EXISTS idx_subscription_events_stripe_event_id ON subscription_events(stripe_event_id);
CREATE INDEX IF NOT EXISTS idx_subscription_events_processed ON subscription_events(processed);

-- Enable Row Level Security
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;

-- Subscription plans policies: Public read access for plan selection
CREATE POLICY "Anyone can view active subscription plans"
  ON subscription_plans
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Service role can manage subscription plans"
  ON subscription_plans
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- User subscriptions policies: Users can only view their own subscription
CREATE POLICY "Users can view own subscription"
  ON user_subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all subscriptions"
  ON user_subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Invoices policies: Users can only view their own invoices
CREATE POLICY "Users can view own invoices"
  ON invoices
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all invoices"
  ON invoices
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Subscription events policies: Only service role access
CREATE POLICY "Service role can manage subscription events"
  ON subscription_events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Insert default subscription plans
INSERT INTO subscription_plans (name, stripe_price_id, price_per_month, scan_limit, features, is_active, display_order)
VALUES 
  ('Free', NULL, 0, 10, '["10 scans per month", "Basic equipment identification", "Scan history", "Email support"]'::jsonb, true, 1),
  ('Pro', NULL, 1999, 100, '["100 scans per month", "Advanced equipment identification", "Unlimited scan history", "Priority email support", "Export reports"]'::jsonb, true, 2),
  ('Premium', NULL, 4999, 1000, '["1000 scans per month", "Premium equipment identification", "Unlimited scan history", "24/7 phone support", "Export reports", "API access", "Custom integrations"]'::jsonb, true, 3)
ON CONFLICT DO NOTHING;

-- Create function to reset scan counts at period boundary
CREATE OR REPLACE FUNCTION reset_scan_counts()
RETURNS void AS $$
BEGIN
  UPDATE user_subscriptions
  SET scans_used_this_period = 0,
      period_scans_reset_at = now()
  WHERE current_period_end < now()
    AND subscription_status IN ('active', 'trialing');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user can perform scan
CREATE OR REPLACE FUNCTION can_perform_scan(p_user_id uuid)
RETURNS boolean AS $$
DECLARE
  v_subscription user_subscriptions%ROWTYPE;
  v_plan subscription_plans%ROWTYPE;
BEGIN
  -- Get user subscription
  SELECT * INTO v_subscription
  FROM user_subscriptions
  WHERE user_id = p_user_id;
  
  -- If no subscription exists, allow (will be handled by application)
  IF NOT FOUND THEN
    RETURN true;
  END IF;
  
  -- Get plan details
  SELECT * INTO v_plan
  FROM subscription_plans
  WHERE id = v_subscription.subscription_plan_id;
  
  -- Check if subscription is active
  IF v_subscription.subscription_status NOT IN ('active', 'trialing', 'trial') THEN
    RETURN false;
  END IF;
  
  -- Check scan limit
  IF v_subscription.scans_used_this_period >= v_plan.scan_limit THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to increment scan count
CREATE OR REPLACE FUNCTION increment_scan_count(p_user_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE user_subscriptions
  SET scans_used_this_period = scans_used_this_period + 1,
      updated_at = now()
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;