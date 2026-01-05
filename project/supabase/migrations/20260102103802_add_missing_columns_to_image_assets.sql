/*
  # Add Missing Columns to Image Assets Table

  ## Overview
  This migration adds missing columns to the existing `image_assets` table
  to support the complete image upload workflow with Edge Function integration.

  ## Changes
  - Add `s3_path` column (alias for storage_key, will be populated from storage_key)
  - Add `original_filename` column for tracking original file names
  - Add `storage_disk` column with default 's3'
  - Add `visibility` column with default 'private'
  - Add `updated_at` column with automatic timestamp updates
  - Add constraints for data validation
  - Create trigger for automatic updated_at updates
*/

-- Add s3_path column (copy from storage_key for existing records)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'image_assets' AND column_name = 's3_path'
  ) THEN
    ALTER TABLE image_assets ADD COLUMN s3_path text;
    -- Copy existing storage_key values to s3_path
    UPDATE image_assets SET s3_path = storage_key WHERE s3_path IS NULL;
    -- Make it NOT NULL after populating
    ALTER TABLE image_assets ALTER COLUMN s3_path SET NOT NULL;
  END IF;
END $$;

-- Add original_filename column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'image_assets' AND column_name = 'original_filename'
  ) THEN
    ALTER TABLE image_assets ADD COLUMN original_filename text DEFAULT 'unknown';
    -- Make it NOT NULL after setting default
    ALTER TABLE image_assets ALTER COLUMN original_filename SET NOT NULL;
  END IF;
END $$;

-- Add storage_disk column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'image_assets' AND column_name = 'storage_disk'
  ) THEN
    ALTER TABLE image_assets ADD COLUMN storage_disk text NOT NULL DEFAULT 's3';
  END IF;
END $$;

-- Add visibility column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'image_assets' AND column_name = 'visibility'
  ) THEN
    ALTER TABLE image_assets ADD COLUMN visibility text NOT NULL DEFAULT 'private';
  END IF;
END $$;

-- Add updated_at column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'image_assets' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE image_assets ADD COLUMN updated_at timestamptz DEFAULT now() NOT NULL;
  END IF;
END $$;

-- Add constraints
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage
    WHERE table_name = 'image_assets' AND constraint_name = 'check_visibility'
  ) THEN
    ALTER TABLE image_assets ADD CONSTRAINT check_visibility CHECK (visibility IN ('private', 'public'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage
    WHERE table_name = 'image_assets' AND constraint_name = 'check_storage_disk'
  ) THEN
    ALTER TABLE image_assets ADD CONSTRAINT check_storage_disk CHECK (storage_disk IN ('s3', 'local'));
  END IF;
END $$;

-- Create index on s3_path if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_image_assets_s3_path ON image_assets(s3_path);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_image_assets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS trigger_update_image_assets_updated_at ON image_assets;
CREATE TRIGGER trigger_update_image_assets_updated_at
  BEFORE UPDATE ON image_assets
  FOR EACH ROW
  EXECUTE FUNCTION update_image_assets_updated_at();
