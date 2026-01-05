/*
  # Add Feedback Notes and Admin Access for Usage Events

  ## Overview
  This migration adds support for detailed feedback notes and ensures admins
  can access all usage events without restrictions.

  ## Changes Made
  
  ### 1. New Columns
  - `feedback_notes` - Text field for user feedback comments (nullable)
  
  ### 2. Indexes
  - Index on feedback column for filtering performance
  - Composite index on (feedback, created_at) for filtered queries
  
  ### 3. Security
  - Admin users with email ending in @p3hvac.com can view all usage events
  - Service role maintains full access
  
  ## Notes
  - feedback_notes is optional and only used when feedback is provided
  - Admin access is granted based on email domain
*/

-- Add feedback_notes column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'usage_events' AND column_name = 'feedback_notes'
  ) THEN
    ALTER TABLE usage_events ADD COLUMN feedback_notes text;
  END IF;
END $$;

-- Create index for feedback filtering
CREATE INDEX IF NOT EXISTS idx_usage_events_feedback ON usage_events(feedback);

-- Create composite index for filtered queries
CREATE INDEX IF NOT EXISTS idx_usage_events_feedback_created_at ON usage_events(feedback, created_at DESC);

-- Admin policy: Allow users with @p3hvac.com email to view all usage events
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'usage_events' AND policyname = 'Admins can view all usage events'
  ) THEN
    CREATE POLICY "Admins can view all usage events"
      ON usage_events
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM auth.users
          WHERE auth.users.id = auth.uid()
          AND auth.users.email LIKE '%@p3hvac.com'
        )
      );
  END IF;
END $$;
