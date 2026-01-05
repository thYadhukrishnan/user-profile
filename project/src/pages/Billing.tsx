import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCard, Loader, CheckCircle, XCircle } from 'lucide-react';
import { UserSubscription, Invoice, SubscriptionPlan } from '../lib/stripe-config';
import {
  getUserSubscription,
  getSubscriptionPlans,
  getInvoices,
  createPortalSession,
  cancelSubscription as cancelUserSubscription,
  reactivateSubscription as reactivateUserSubscription,
} from '../lib/subscriptionService';
import SubscriptionOverview from '../components/billing/SubscriptionOverview';
import PlanSelector from '../components/billing/PlanSelector';
import InvoiceHistory from '../components/billing/InvoiceHistory';

export default function Billing() {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');

    if (success === 'true') {
      setSuccessMessage('Subscription activated successfully!');
      setTimeout(() => setSuccessMessage(null), 5000);
      window.history.replaceState({}, '', '/billing');
    } else if (canceled === 'true') {
      setError('Subscription checkout was canceled.');
      setTimeout(() => setError(null), 5000);
      window.history.replaceState({}, '', '/billing');
    }
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subscriptionData, plansData] = await Promise.all([
        getUserSubscription(),
        getSubscriptionPlans(),
      ]);

      setSubscription(subscriptionData);
      setPlans(plansData);

      if (subscriptionData) {
        setInvoicesLoading(true);
        const invoicesData = await getInvoices();
        setInvoices(invoicesData);
        setInvoicesLoading(false);
      } else {
        setInvoicesLoading(false);
      }
    } catch (err) {
      console.error('Error loading billing data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  const handleManagePayment = async () => {
    try {
      const url = await createPortalSession();
      window.location.href = url;
    } catch (err) {
      console.error('Error creating portal session:', err);
      setError(err instanceof Error ? err.message : 'Failed to open payment portal');
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will continue to have access until the end of your billing period.')) {
      return;
    }

    try {
      await cancelUserSubscription();
      setSuccessMessage('Subscription will be canceled at the end of the billing period.');
      setTimeout(() => setSuccessMessage(null), 5000);
      await loadData();
    } catch (err) {
      console.error('Error canceling subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to cancel subscription');
    }
  };

  const handleReactivateSubscription = async () => {
    try {
      await reactivateUserSubscription();
      setSuccessMessage('Subscription reactivated successfully!');
      setTimeout(() => setSuccessMessage(null), 5000);
      await loadData();
    } catch (err) {
      console.error('Error reactivating subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to reactivate subscription');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-[#0078AE] mx-auto mb-4" />
          <p className="text-gray-600">Loading billing information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center mb-2">
            <CreditCard className="w-8 h-8 text-[#0078AE] mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Billing & Subscriptions</h1>
          </div>
          <p className="text-gray-600">Manage your subscription, payment methods, and invoices</p>
        </div>

        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <XCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="space-y-8">
          <SubscriptionOverview
            subscription={subscription}
            onManagePayment={handleManagePayment}
            onCancelSubscription={handleCancelSubscription}
            onReactivateSubscription={handleReactivateSubscription}
          />

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Plans</h2>
            <PlanSelector
              plans={plans}
              currentPlanId={subscription?.subscription_plan_id}
              onPlanSelected={loadData}
            />
          </div>

          {subscription && (
            <InvoiceHistory invoices={invoices} loading={invoicesLoading} />
          )}
        </div>
      </div>
    </div>
  );
}
