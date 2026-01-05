import { supabase } from './supabase';
import { UserSubscription, SubscriptionPlan, Invoice } from './stripe-config';

const SUBSCRIPTION_API_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/subscription-api`;

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  return {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
    'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
  };
}

export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('is_active', true)
    .order('display_order');

  if (error) {
    console.error('Error fetching plans:', error);
    throw error;
  }

  return data || [];
}

export async function getUserSubscription(): Promise<UserSubscription | null> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${SUBSCRIPTION_API_URL}/get-subscription`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch subscription');
    }

    const { subscription } = await response.json();
    return subscription;
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    return null;
  }
}

export async function createCheckoutSession(
  priceId: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ sessionId: string; url: string }> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${SUBSCRIPTION_API_URL}/create-checkout`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ priceId, successUrl, cancelUrl }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create checkout session');
  }

  return await response.json();
}

export async function createPortalSession(): Promise<string> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${SUBSCRIPTION_API_URL}/create-portal-session`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create portal session');
  }

  const { url } = await response.json();
  return url;
}

export async function cancelSubscription(): Promise<void> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${SUBSCRIPTION_API_URL}/cancel-subscription`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to cancel subscription');
  }
}

export async function reactivateSubscription(): Promise<void> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${SUBSCRIPTION_API_URL}/reactivate-subscription`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to reactivate subscription');
  }
}

export async function getInvoices(): Promise<Invoice[]> {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${SUBSCRIPTION_API_URL}/get-invoices`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch invoices');
    }

    const { invoices } = await response.json();
    return invoices || [];
  } catch (error) {
    console.error('Error fetching invoices:', error);
    return [];
  }
}

export async function incrementScanCount(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.rpc('increment_scan_count', {
    p_user_id: user.id,
  });

  if (error) {
    console.error('Error incrementing scan count:', error);
  }
}

export async function canPerformScan(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase.rpc('can_perform_scan', {
    p_user_id: user.id,
  });

  if (error) {
    console.error('Error checking scan availability:', error);
    return false;
  }

  return data === true;
}
