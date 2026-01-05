/*
  # Organization-Based Subscription System

  ## Overview
  This migration creates a complete organization subscription system that allows:
  - Companies to create organizations with multiple team members
  - Seat-based subscription billing at the organization level
  - Role-based access control (owner, admin, member)
  - Usage tracking across all organization members
  - Invitation system for adding new members

  ## New Tables

  ### `organizations`
  Stores organization/company information
  - `id` (uuid, primary key) - Unique organization identifier
  - `name` (text) - Organization display name
  - `slug` (text, unique) - URL-friendly identifier
  - `owner_id` (uuid) - References auth.users (organization owner)
  - `description` (text, nullable) - Optional organization description
  - `settings` (jsonb) - Organization preferences and configuration
  - `created_at` (timestamptz) - When organization was created
  - `updated_at` (timestamptz) - Last update time

  ### `organization_members`
  Tracks membership and roles within organizations
  - `id` (uuid, primary key) - Unique membership record
  - `organization_id` (uuid) - References organizations
  - `user_id` (uuid) - References auth.users
  - `role` (text) - Member role: owner, admin, member
  - `joined_at` (timestamptz) - When user joined organization
  - `invited_by` (uuid, nullable) - References auth.users (who invited this member)
  - UNIQUE constraint on (organization_id, user_id)

  ### `organization_subscriptions`
  Manages organization-level subscription billing
  - `id` (uuid, primary key) - Unique subscription record
  - `organization_id` (uuid) - References organizations
  - `subscription_plan_id` (uuid) - References subscription_plans
  - `stripe_customer_id` (text, nullable) - Stripe Customer ID
  - `stripe_subscription_id` (text, nullable) - Stripe Subscription ID
  - `subscription_status` (text) - Status: trial, active, past_due, canceled, incomplete
  - `seat_count` (integer) - Number of purchased seats
  - `seats_used` (integer) - Number of active members
  - `current_period_start` (timestamptz, nullable) - Billing period start
  - `current_period_end` (timestamptz, nullable) - Billing period end
  - `scans_used_this_period` (integer) - Total scans across all members
  - `cancel_at_period_end` (boolean) - Whether subscription will cancel
  - `created_at` (timestamptz) - Record creation time
  - `updated_at` (timestamptz) - Last update time
  - UNIQUE constraint on organization_id

  ### `organization_invitations`
  Manages pending member invitations
  - `id` (uuid, primary key) - Unique invitation record
  - `organization_id` (uuid) - References organizations
  - `email` (text) - Invitee email address
  - `role` (text) - Role to assign: admin, member
  - `token` (uuid, unique) - Unique invitation token for acceptance
  - `invited_by` (uuid) - References auth.users (inviter)
  - `expires_at` (timestamptz) - Invitation expiration
  - `accepted_at` (timestamptz, nullable) - When invitation was accepted
  - `created_at` (timestamptz) - When invitation was sent

  ## Modified Tables

  ### `subscription_plans`
  - Add `is_organization_plan` (boolean) - Whether plan is for organizations
  - Add `per_seat_price` (integer) - Price per seat in cents for org plans
  - Add `minimum_seats` (integer) - Minimum seats required
  - Add `maximum_seats` (integer, nullable) - Maximum seats allowed

  ### `idpro_scans`
  - Add `organization_id` (uuid, nullable) - Links scan to organization if applicable

  ## Security
  - Enable RLS on all new tables
  - Users can only access organizations they are members of
  - Only owners and admins can manage organization settings
  - Only owners can delete organizations or change ownership
  - Members can view organization details and usage

  ## Indexes
  - Organization slug for unique lookups
  - Organization members for user and organization queries
  - Invitation tokens for acceptance flow
  - Organization subscriptions for billing queries
  - Scan organization_id for analytics
*/

-- Create organizations table first (needed for foreign keys)
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description text,
  settings jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Add organization fields to subscription_plans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscription_plans' AND column_name = 'is_organization_plan'
  ) THEN
    ALTER TABLE subscription_plans ADD COLUMN is_organization_plan boolean DEFAULT false NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscription_plans' AND column_name = 'per_seat_price'
  ) THEN
    ALTER TABLE subscription_plans ADD COLUMN per_seat_price integer DEFAULT 0;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscription_plans' AND column_name = 'minimum_seats'
  ) THEN
    ALTER TABLE subscription_plans ADD COLUMN minimum_seats integer DEFAULT 1;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscription_plans' AND column_name = 'maximum_seats'
  ) THEN
    ALTER TABLE subscription_plans ADD COLUMN maximum_seats integer;
  END IF;
END $$;

-- Add organization_id to idpro_scans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'idpro_scans' AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE idpro_scans ADD COLUMN organization_id uuid REFERENCES organizations(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create organization_members table
CREATE TABLE IF NOT EXISTS organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  joined_at timestamptz DEFAULT now() NOT NULL,
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE(organization_id, user_id)
);

-- Create organization_subscriptions table
CREATE TABLE IF NOT EXISTS organization_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
  subscription_plan_id uuid NOT NULL REFERENCES subscription_plans(id),
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text NOT NULL DEFAULT 'trial',
  seat_count integer NOT NULL DEFAULT 1,
  seats_used integer NOT NULL DEFAULT 0,
  current_period_start timestamptz,
  current_period_end timestamptz,
  scans_used_this_period integer NOT NULL DEFAULT 0,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create organization_invitations table
CREATE TABLE IF NOT EXISTS organization_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'member')),
  token uuid UNIQUE DEFAULT gen_random_uuid() NOT NULL,
  invited_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_organizations_slug ON organizations(slug);
CREATE INDEX IF NOT EXISTS idx_organizations_owner_id ON organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_organization_members_org_id ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_organization_members_user_id ON organization_members(user_id);
CREATE INDEX IF NOT EXISTS idx_organization_subscriptions_org_id ON organization_subscriptions(organization_id);
CREATE INDEX IF NOT EXISTS idx_organization_invitations_token ON organization_invitations(token);
CREATE INDEX IF NOT EXISTS idx_organization_invitations_email ON organization_invitations(email);
CREATE INDEX IF NOT EXISTS idx_idpro_scans_organization_id ON idpro_scans(organization_id);

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_invitations ENABLE ROW LEVEL SECURITY;

-- Organizations policies
CREATE POLICY "Users can view organizations they belong to"
  ON organizations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create organizations"
  ON organizations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners and admins can update organizations"
  ON organizations
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Only owners can delete organizations"
  ON organizations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- Organization members policies
CREATE POLICY "Users can view members of their organizations"
  ON organization_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Owners and admins can add members"
  ON organization_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organization_members.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can update member roles"
  ON organization_members
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id
      AND om.user_id = auth.uid()
      AND om.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can remove members"
  ON organization_members
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id
      AND om.user_id = auth.uid()
      AND om.role IN ('owner', 'admin')
    )
  );

-- Organization subscriptions policies
CREATE POLICY "Members can view their organization subscription"
  ON organization_subscriptions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organization_subscriptions.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can manage organization subscriptions"
  ON organization_subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Organization invitations policies
CREATE POLICY "Members can view invitations for their organization"
  ON organization_invitations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organization_invitations.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Owners and admins can create invitations"
  ON organization_invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organization_invitations.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Owners and admins can delete invitations"
  ON organization_invitations
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organization_invitations.organization_id
      AND organization_members.user_id = auth.uid()
      AND organization_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Service role can manage all invitations"
  ON organization_invitations
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Insert organization subscription plans
INSERT INTO subscription_plans (name, stripe_price_id, price_per_month, scan_limit, features, is_active, display_order, is_organization_plan, per_seat_price, minimum_seats, maximum_seats)
VALUES 
  ('Starter Team', NULL, 4999, 500, '["500 scans per month", "Up to 5 team members", "Shared scan history", "Email support", "Basic analytics"]'::jsonb, true, 4, true, 999, 1, 5),
  ('Professional Team', NULL, 9999, 2000, '["2000 scans per month", "Up to 20 team members", "Shared scan history", "Priority support", "Advanced analytics", "Export reports", "API access"]'::jsonb, true, 5, true, 499, 5, 20),
  ('Enterprise', NULL, 24999, 10000, '["10000 scans per month", "Unlimited team members", "Shared scan history", "24/7 phone support", "Advanced analytics", "Export reports", "API access", "Custom integrations", "Dedicated account manager"]'::jsonb, true, 6, true, 249, 20, NULL)
ON CONFLICT DO NOTHING;

-- Function to automatically add owner as organization member
CREATE OR REPLACE FUNCTION add_owner_as_member()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO organization_members (organization_id, user_id, role, invited_by)
  VALUES (NEW.id, NEW.owner_id, 'owner', NEW.owner_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_add_owner_as_member ON organizations;
CREATE TRIGGER trigger_add_owner_as_member
  AFTER INSERT ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION add_owner_as_member();

-- Function to update seats_used count
CREATE OR REPLACE FUNCTION update_organization_seats_used()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE organization_subscriptions
    SET seats_used = (
      SELECT COUNT(*) FROM organization_members
      WHERE organization_members.organization_id = NEW.organization_id
    )
    WHERE organization_id = NEW.organization_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE organization_subscriptions
    SET seats_used = (
      SELECT COUNT(*) FROM organization_members
      WHERE organization_members.organization_id = OLD.organization_id
    )
    WHERE organization_id = OLD.organization_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_update_seats_used_insert ON organization_members;
CREATE TRIGGER trigger_update_seats_used_insert
  AFTER INSERT ON organization_members
  FOR EACH ROW
  EXECUTE FUNCTION update_organization_seats_used();

DROP TRIGGER IF EXISTS trigger_update_seats_used_delete ON organization_members;
CREATE TRIGGER trigger_update_seats_used_delete
  AFTER DELETE ON organization_members
  FOR EACH ROW
  EXECUTE FUNCTION update_organization_seats_used();
