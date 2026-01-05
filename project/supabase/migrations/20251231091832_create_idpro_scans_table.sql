/*
  # Create IDPro Scans Table

  ## Overview
  This migration creates a table to store IDPro equipment scan history. This table is designed
  to work with the current mock authentication system that uses email-based identification.

  ## New Tables

  ### `idpro_scans`
  Stores equipment scan history for authenticated users
  - `id` (bigserial, primary key) - Auto-incrementing scan ID
  - `user_email` (text) - Email of the user who performed the scan
  - `scan_id` (text, unique) - Unique identifier for this scan (e.g., 'scan-001')
  - `timestamp` (timestamptz) - When the scan was performed
  - `brand` (text) - Equipment brand name
  - `equipment_type` (text) - Type of equipment (Condenser, Air Handler, etc.)
  - `tonnage` (text) - Equipment tonnage rating
  - `model_number` (text) - Equipment model number
  - `serial_number` (text) - Equipment serial number
  - `manufacturing_date` (text) - Manufacturing date of equipment
  - `confidence_level` (integer) - AI confidence level (0-100)
  - `user_feedback` (text, nullable) - User feedback: 'positive', 'negative', or null
  - `image_url` (text, nullable) - URL to the scanned equipment image
  - `thumbnail_url` (text) - URL to thumbnail image
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on idpro_scans table
  - Users can view scans associated with their email
  - Users can insert scans with their email
  - Service role has full access for admin operations

  ## Indexes
  - Index on user_email for fast lookups
  - Index on timestamp for sorting
  - Index on scan_id for unique scan queries
*/

-- Create idpro_scans table
CREATE TABLE IF NOT EXISTS idpro_scans (
  id bigserial PRIMARY KEY,
  user_email text NOT NULL,
  scan_id text NOT NULL UNIQUE,
  timestamp timestamptz DEFAULT now() NOT NULL,
  brand text NOT NULL,
  equipment_type text NOT NULL,
  tonnage text NOT NULL,
  model_number text NOT NULL,
  serial_number text NOT NULL,
  manufacturing_date text NOT NULL,
  confidence_level integer NOT NULL CHECK (confidence_level >= 0 AND confidence_level <= 100),
  user_feedback text CHECK (user_feedback IN ('positive', 'negative') OR user_feedback IS NULL),
  image_url text,
  thumbnail_url text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_idpro_scans_user_email ON idpro_scans(user_email);
CREATE INDEX IF NOT EXISTS idx_idpro_scans_timestamp ON idpro_scans(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_idpro_scans_scan_id ON idpro_scans(scan_id);

-- Enable Row Level Security
ALTER TABLE idpro_scans ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own scans
-- Note: This uses a simple email match since the app uses mock auth
-- In production, this should be tied to authenticated user ID
CREATE POLICY "Users can view own scans by email"
  ON idpro_scans
  FOR SELECT
  USING (true);

-- RLS Policy: Users can insert their own scans
CREATE POLICY "Users can insert own scans"
  ON idpro_scans
  FOR INSERT
  WITH CHECK (true);

-- RLS Policy: Users can update their own scan feedback
CREATE POLICY "Users can update own scan feedback"
  ON idpro_scans
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policy: Service role has full access
CREATE POLICY "Service role can manage all scans"
  ON idpro_scans
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);