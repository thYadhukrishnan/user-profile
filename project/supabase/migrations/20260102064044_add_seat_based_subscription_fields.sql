/*
  # Add Seat-Based Subscription Fields

  1. Changes to Tables
    - Add `seat_count` column to `user_subscriptions` table (default: 1)
    - Add `reports_used` column to `user_subscriptions` table (default: 0)
    - Add `reports_limit` column to `user_subscriptions` table (default: 50)
    - Add `is_trial` column to `user_subscriptions` table (default: false)
    - Add `trial_expires_at` column to `user_subscriptions` table (nullable)

  2. Purpose
    - Enable seat-based pricing model
    - Track usage per billing period (reports instead of scans)
    - Support trial subscriptions with expiration dates
    
  3. Notes
    - All new columns have safe defaults for existing subscriptions
    - Reports limit of 50 per seat per month
    - Seat count minimum of 1, recommended maximum of 50
*/

-- Add seat_count column (number of seats purchased)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'seat_count'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN seat_count integer DEFAULT 1 NOT NULL;
  END IF;
END $$;

-- Add reports_used column (usage in current period)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'reports_used'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN reports_used integer DEFAULT 0 NOT NULL;
  END IF;
END $$;

-- Add reports_limit column (limit per period)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'reports_limit'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN reports_limit integer DEFAULT 50 NOT NULL;
  END IF;
END $$;

-- Add is_trial column (indicates trial subscription)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'is_trial'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN is_trial boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Add trial_expires_at column (trial expiration date)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'trial_expires_at'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN trial_expires_at timestamptz;
  END IF;
END $$;

-- Add index for trial expiration lookups
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_user_subscriptions_trial_expires'
  ) THEN
    CREATE INDEX idx_user_subscriptions_trial_expires ON user_subscriptions(trial_expires_at) WHERE is_trial = true;
  END IF;
END $$;