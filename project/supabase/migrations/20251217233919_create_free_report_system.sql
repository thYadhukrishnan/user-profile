/*
  # Free Report System with Anonymous Usage Tracking

  ## Overview
  This migration sets up the database schema for a freemium security scanning system that allows:
  - Anonymous users to run up to 10 free scans tracked by browser session
  - Users to save reports by providing email and verifying via magic link
  - Migration of anonymous reports to verified user accounts upon email verification

  ## New Tables

  ### `sessions`
  Tracks anonymous browser sessions and their scan usage
  - `session_token` (uuid, primary key) - Unique identifier stored in browser localStorage
  - `report_count` (integer, default 0) - Number of scans performed in this session
  - `created_at` (timestamptz) - When session was first created
  - `last_used_at` (timestamptz) - Last time a scan was performed

  ### `pending_reports`
  Stores scan results before email verification
  - `report_token` (uuid, primary key) - Unique identifier for this specific report
  - `session_token` (uuid) - Links to sessions table
  - `report_data` (jsonb) - Complete scan results stored as JSON
  - `email` (text, nullable) - User email if they chose to save the report
  - `name` (text, nullable) - User name for personalization
  - `phone` (text, nullable) - Optional contact phone number
  - `created_at` (timestamptz) - When report was generated

  ### `reports`
  Permanent storage for verified user reports
  - `id` (bigserial, primary key) - Auto-incrementing ID
  - `user_id` (uuid) - References auth.users table
  - `report_token` (uuid) - Original report token from pending_reports
  - `report_data` (jsonb) - Complete scan results stored as JSON
  - `created_at` (timestamptz) - Original report generation time
  - `verified_at` (timestamptz) - When user verified their email

  ## Security
  - Enable RLS on all tables
  - Sessions table: No policies (accessed anonymously via API)
  - Pending_reports table: No policies (accessed via token lookup)
  - Reports table: Users can only read their own reports

  ## Indexes
  - Index on session_token in pending_reports for fast lookups
  - Index on report_token in reports for verification flow
  - Index on user_id in reports for user dashboard queries
*/

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  session_token uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_count integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  last_used_at timestamptz DEFAULT now() NOT NULL
);

-- Create pending_reports table
CREATE TABLE IF NOT EXISTS pending_reports (
  report_token uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token uuid NOT NULL REFERENCES sessions(session_token) ON DELETE CASCADE,
  report_data jsonb NOT NULL,
  email text,
  name text,
  phone text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create reports table
CREATE TABLE IF NOT EXISTS reports (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_token uuid NOT NULL UNIQUE,
  report_data jsonb NOT NULL,
  created_at timestamptz NOT NULL,
  verified_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_pending_reports_session_token ON pending_reports(session_token);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_report_token ON reports(report_token);

-- Enable Row Level Security
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Sessions policies: Allow anonymous access via service role only
CREATE POLICY "Service role can manage sessions"
  ON sessions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Pending reports policies: Allow anonymous access via service role only
CREATE POLICY "Service role can manage pending reports"
  ON pending_reports
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Reports policies: Users can only read their own reports
CREATE POLICY "Users can view own reports"
  ON reports
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reports"
  ON reports
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage all reports"
  ON reports
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);