/*
  # Add Missing Columns to Usage Events Table

  ## Overview
  This migration ensures the `usage_events` table has all necessary columns
  for tracking scan events with proper user and session association.

  ## Changes
  - Add `anonymous_session_id` column for anonymous session tracking
  - Add `app_id` column for multi-app identification
  - Add `unit_type` column for event type identification
  - Add `manufacturing_date` column for equipment date tracking
  - Add `confidence_score` column for AI confidence tracking
  - Add `is_saved` column for report save status
  - Add indexes for performance
  - Ensure proper constraints

  ## Notes
  - Existing columns are preserved
  - New columns are nullable or have defaults to avoid breaking existing data
*/

-- Add anonymous_session_id column (for session tracking)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'anonymous_session_id'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN anonymous_session_id bigint;
  END IF;
END $$;

-- Add app_id column (for multi-app support)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'app_id'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN app_id uuid;
  END IF;
END $$;

-- Add unit_type column (for event type)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'unit_type'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN unit_type text DEFAULT 'scan';
  END IF;
END $$;

-- Add manufacturing_date column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'manufacturing_date'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN manufacturing_date text;
  END IF;
END $$;

-- Add confidence_score column (separate from overall_confidence)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'confidence_score'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN confidence_score numeric;
  END IF;
END $$;

-- Add is_saved column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'is_saved'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN is_saved boolean DEFAULT false;
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_usage_events_user_id ON usage_events(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_anonymous_session_id ON usage_events(anonymous_session_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_app_id ON usage_events(app_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_image_asset_id ON usage_events(image_asset_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_created_at ON usage_events(created_at DESC);

-- Ensure RLS policies exist for usage_events
-- Policy: Authenticated users can view their own usage events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'usage_events' AND policyname = 'Users can view own usage events'
  ) THEN
    CREATE POLICY "Users can view own usage events"
      ON usage_events
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid()::text);
  END IF;
END $$;

-- Policy: Authenticated users can insert their own usage events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'usage_events' AND policyname = 'Users can insert own usage events'
  ) THEN
    CREATE POLICY "Users can insert own usage events"
      ON usage_events
      FOR INSERT
      TO authenticated
      WITH CHECK (user_id = auth.uid()::text OR user_id IS NULL);
  END IF;
END $$;

-- Policy: Users can update their own usage events (for feedback)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'usage_events' AND policyname = 'Users can update own usage events'
  ) THEN
    CREATE POLICY "Users can update own usage events"
      ON usage_events
      FOR UPDATE
      TO authenticated
      USING (user_id = auth.uid()::text);
  END IF;
END $$;

-- Policy: Service role has full access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'usage_events' AND policyname = 'Service role can manage all usage events'
  ) THEN
    CREATE POLICY "Service role can manage all usage events"
      ON usage_events
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
