/*
  # Add registration tracking to sessions table

  1. Changes
    - Add `has_registered` column to `sessions` table
      - Type: boolean
      - Default: false
      - Tracks whether user has provided contact information (name, email, phone)
  
  2. Purpose
    - Implements Gate #1: After first scan, users must register before second scan
    - Allows system to track if user has already provided registration details
    - Prevents duplicate registration prompts after user has registered
*/

-- Add has_registered column to sessions table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sessions' AND column_name = 'has_registered'
  ) THEN
    ALTER TABLE sessions ADD COLUMN has_registered boolean DEFAULT false NOT NULL;
  END IF;
END $$;
