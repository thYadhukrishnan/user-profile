# Billing & Subscription Setup Guide

This guide explains how to configure and use the billing and subscription system in P3 Tool Box.

## Overview

The billing system is powered by Stripe and provides:
- Multiple subscription tiers (Free, Pro, Premium)
- Secure payment processing via Stripe Checkout
- Subscription management through Stripe Customer Portal
- Invoice history and tracking
- Automatic scan limit enforcement
- Webhook-based subscription updates

## Prerequisites

1. **Stripe Account**: Create an account at [stripe.com](https://stripe.com)
2. **Supabase Project**: Already configured (database is ready)

## Stripe Configuration

### 1. Get Your Stripe Keys

1. Log in to your [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers → API keys**
3. Copy your **Secret key** (starts with `sk_`)
4. Copy your **Publishable key** (starts with `pk_`)

### 2. Create Subscription Products and Prices

1. Go to **Products** in your Stripe Dashboard
2. Create products for each plan:

   **Pro Plan**:
   - Name: Pro Plan
   - Price: $19.99/month (or your desired price)
   - Billing: Recurring monthly
   - Copy the **Price ID** (starts with `price_`)

   **Premium Plan**:
   - Name: Premium Plan
   - Price: $49.99/month (or your desired price)
   - Billing: Recurring monthly
   - Copy the **Price ID** (starts with `price_`)

### 3. Update Subscription Plans in Database

Run the following SQL in your Supabase SQL Editor to update the plans with your Stripe Price IDs:

```sql
-- Update Pro plan with your Stripe Price ID
UPDATE subscription_plans
SET stripe_price_id = 'price_YOUR_PRO_PRICE_ID_HERE'
WHERE name = 'Pro';

-- Update Premium plan with your Stripe Price ID
UPDATE subscription_plans
SET stripe_price_id = 'price_YOUR_PREMIUM_PRICE_ID_HERE'
WHERE name = 'Premium';
```

### 4. Configure Stripe Secrets in Supabase

The Stripe secrets are automatically configured in Supabase Edge Functions. You only need to add them once:

1. Go to your Supabase Dashboard
2. Navigate to **Edge Functions → Settings**
3. Add the following secrets:
   - `STRIPE_SECRET_KEY`: Your Stripe secret key
   - `STRIPE_WEBHOOK_SECRET`: (Will be configured after webhook setup)

### 5. Set Up Stripe Webhooks

1. In Stripe Dashboard, go to **Developers → Webhooks**
2. Click **Add endpoint**
3. Enter the webhook URL:
   ```
   https://[YOUR_SUPABASE_PROJECT_ID].supabase.co/functions/v1/stripe-webhook
   ```
4. Select these events to listen for:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Click **Add endpoint**
6. Copy the **Signing secret** (starts with `whsec_`)
7. Add this to your Supabase secrets as `STRIPE_WEBHOOK_SECRET`

## Testing in Development

### Test Mode

Stripe provides test mode for development:
1. Use test API keys (they start with `sk_test_` and `pk_test_`)
2. Use test card numbers:
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`
   - Requires authentication: `4000 0025 0000 3155`

### Testing Webhooks Locally

Use the Stripe CLI to forward webhooks to your local development:

```bash
stripe listen --forward-to http://localhost:54321/functions/v1/stripe-webhook
```

## User Flow

### For New Users

1. User registers and starts with Free plan (10 scans/month)
2. When limit is reached, they see the upgrade modal
3. Clicking "Upgrade Now" takes them to `/billing`
4. They can select a plan and complete checkout via Stripe
5. After successful payment, they're redirected back with unlimited scans

### For Existing Subscribers

1. Users can access billing via profile dropdown → "Billing and Subscriptions"
2. They can view:
   - Current subscription status
   - Remaining scans
   - Next billing date
   - Invoice history
3. They can:
   - Update payment method
   - Cancel subscription
   - Reactivate canceled subscription
   - Upgrade/downgrade plans

## Database Tables

### `subscription_plans`
Stores available subscription tiers

### `user_subscriptions`
Tracks each user's subscription status and usage

### `invoices`
Stores invoice history for transparency

### `subscription_events`
Logs all webhook events for debugging

## Security Features

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Webhook signature verification
- Secure payment processing via Stripe
- No credit card data stored in your database

## Troubleshooting

### Webhooks Not Working

1. Check webhook signing secret is correct in Supabase
2. Verify webhook URL is correct
3. Check Supabase Edge Function logs
4. Look at webhook delivery attempts in Stripe Dashboard

### Subscription Not Updating

1. Check `subscription_events` table for errors
2. Verify user_id is in subscription metadata
3. Check Edge Function logs for errors

### Payment Failures

- Users in grace period can still access features
- Status changes to `past_due`
- User sees warning banner to update payment

## Support

For issues with:
- **Stripe**: [Stripe Support](https://support.stripe.com)
- **Supabase**: [Supabase Docs](https://supabase.com/docs)
- **Application**: Check application logs and database records

## Production Checklist

Before going live:
- [ ] Switch from Stripe test keys to live keys
- [ ] Update webhook endpoint to production URL
- [ ] Test complete subscription flow with real payment
- [ ] Verify webhook events are processed correctly
- [ ] Test subscription cancellation flow
- [ ] Test payment failure handling
- [ ] Review and update plan pricing if needed
- [ ] Set up Stripe customer email notifications
- [ ] Configure tax collection if required
