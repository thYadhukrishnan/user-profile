import { UserSubscription } from './stripe-config';

export function hasActiveSubscription(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return ['active', 'trialing', 'trial'].includes(subscription.subscription_status);
}

export function canAccessPremiumFeatures(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return hasActiveSubscription(subscription) && !isLimitReached(subscription);
}

export function isLimitReached(subscription: UserSubscription | null): boolean {
  if (!subscription || !subscription.subscription_plan) return false;

  return subscription.scans_used_this_period >= subscription.subscription_plan.scan_limit;
}

export function getRemainingScans(subscription: UserSubscription | null): number {
  if (!subscription || !subscription.subscription_plan) return 0;

  const remaining = subscription.subscription_plan.scan_limit - subscription.scans_used_this_period;
  return Math.max(0, remaining);
}

export function getSubscriptionTier(subscription: UserSubscription | null): string {
  if (!subscription || !subscription.subscription_plan) return 'Free';

  return subscription.subscription_plan.name;
}

export function isInGracePeriod(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return subscription.subscription_status === 'past_due';
}

export function needsPaymentUpdate(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return subscription.subscription_status === 'past_due' ||
         subscription.subscription_status === 'incomplete';
}

export function getNextBillingDate(subscription: UserSubscription | null): string | null {
  if (!subscription || !subscription.current_period_end) return null;

  return subscription.current_period_end;
}

export function getSubscriptionStatusText(subscription: UserSubscription | null): string {
  if (!subscription) return 'No subscription';

  if (subscription.cancel_at_period_end) {
    return 'Cancels at period end';
  }

  switch (subscription.subscription_status) {
    case 'trial':
    case 'trialing':
      return 'Trial';
    case 'active':
      return 'Active';
    case 'past_due':
      return 'Payment past due';
    case 'canceled':
      return 'Canceled';
    case 'incomplete':
      return 'Payment incomplete';
    default:
      return subscription.subscription_status;
  }
}

export function isCanceled(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return subscription.subscription_status === 'canceled';
}

export function willCancelAtPeriodEnd(subscription: UserSubscription | null): boolean {
  if (!subscription) return false;

  return subscription.cancel_at_period_end;
}

export function getScanUsagePercentage(subscription: UserSubscription | null): number {
  if (!subscription || !subscription.subscription_plan) return 0;

  const percentage = (subscription.scans_used_this_period / subscription.subscription_plan.scan_limit) * 100;
  return Math.min(100, Math.round(percentage));
}
