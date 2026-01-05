/*
  # Fix Companies Table Schema

  ## Changes
  1. Replace user_email with proper user_id foreign key to auth.users
  2. Fix column naming to match interface expectations
  3. Add proper RLS policies for user-based access

  ## Column Changes
  - Add `user_id` (uuid) - Foreign key to auth.users(id)
  - Remove `user_email` (text) - Replaced by user_id
  - Rename `address_line_1` to `address_line1`
  - Rename `address_line_2` to `address_line2`
  - Rename `zip_code` to `zip`

  ## Security
  - Enable RLS on companies table (if not already enabled)
  - Add policy for users to manage their own company
*/

-- Drop all existing policies that depend on user_email
DROP POLICY IF EXISTS "Users can view own company" ON companies;
DROP POLICY IF EXISTS "Users can insert own company" ON companies;
DROP POLICY IF EXISTS "Users can update own company" ON companies;
DROP POLICY IF EXISTS "Users can delete own company" ON companies;

-- Drop image_assets policies that depend on companies.user_email
DROP POLICY IF EXISTS "Users can view own images or company images" ON image_assets;
DROP POLICY IF EXISTS "Users can update own images or company images" ON image_assets;
DROP POLICY IF EXISTS "Users can delete own images or company images" ON image_assets;

-- Add user_id column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE companies ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Rename address columns to match interface
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'address_line_1'
  ) THEN
    ALTER TABLE companies RENAME COLUMN address_line_1 TO address_line1;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'address_line_2'
  ) THEN
    ALTER TABLE companies RENAME COLUMN address_line_2 TO address_line2;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'zip_code'
  ) THEN
    ALTER TABLE companies RENAME COLUMN zip_code TO zip;
  END IF;
END $$;

-- Drop user_email column
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'companies' AND column_name = 'user_email'
  ) THEN
    ALTER TABLE companies DROP COLUMN user_email CASCADE;
  END IF;
END $$;

-- Ensure RLS is enabled
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Create new policies for user access based on user_id
CREATE POLICY "Users can view their own company"
  ON companies
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own company"
  ON companies
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own company"
  ON companies
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own company"
  ON companies
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Recreate image_assets policies without user_email dependency
CREATE POLICY "Users can view own images or company images"
  ON image_assets
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert images"
  ON image_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own images or company images"
  ON image_assets
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  )
  WITH CHECK (
    user_id = auth.uid() OR
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can delete own images or company images"
  ON image_assets
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  );

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);
