import { Calendar, CreditCard, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { UserSubscription } from '../../lib/stripe-config';
import { formatCurrency, formatDate, SUBSCRIPTION_STATUS_LABELS, SUBSCRIPTION_STATUS_COLORS } from '../../lib/stripe-config';
import { getRemainingScans, getScanUsagePercentage } from '../../lib/subscriptionStatus';

interface SubscriptionOverviewProps {
  subscription: UserSubscription | null;
  onManagePayment: () => void;
  onCancelSubscription: () => void;
  onReactivateSubscription: () => void;
}

export default function SubscriptionOverview({
  subscription,
  onManagePayment,
  onCancelSubscription,
  onReactivateSubscription,
}: SubscriptionOverviewProps) {
  if (!subscription) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Current Subscription</h2>
        <p className="text-gray-600">You do not have an active subscription.</p>
      </div>
    );
  }

  const plan = subscription.subscription_plan;
  const remainingScans = getRemainingScans(subscription);
  const usagePercentage = getScanUsagePercentage(subscription);

  return (
    <div className="space-y-6">
      {subscription.subscription_status === 'past_due' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <AlertTriangle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-red-900 mb-1">Payment Past Due</h3>
            <p className="text-sm text-red-700 mb-3">
              Your payment has failed. Please update your payment method to continue your subscription.
            </p>
            <button
              onClick={onManagePayment}
              className="text-sm font-semibold text-red-600 hover:text-red-800 underline"
            >
              Update Payment Method
            </button>
          </div>
        </div>
      )}

      {subscription.cancel_at_period_end && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-900 mb-1">Subscription Ending</h3>
            <p className="text-sm text-yellow-700 mb-3">
              Your subscription will end on {formatDate(subscription.current_period_end)}. You can reactivate anytime before then.
            </p>
            <button
              onClick={onReactivateSubscription}
              className="text-sm font-semibold text-yellow-600 hover:text-yellow-800 underline"
            >
              Reactivate Subscription
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Current Subscription</h2>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            SUBSCRIPTION_STATUS_COLORS[subscription.subscription_status] || 'bg-gray-100 text-gray-800'
          }`}>
            {SUBSCRIPTION_STATUS_LABELS[subscription.subscription_status] || subscription.subscription_status}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-2xl font-bold text-gray-900">{plan?.name || 'Unknown Plan'}</h3>
              <span className="text-2xl font-bold text-[#0078AE]">
                {formatCurrency(plan?.price_per_month || 0)}
                <span className="text-base font-normal text-gray-600">/month</span>
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start">
                <Calendar className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Next Billing Date</div>
                  <div className="text-base font-semibold text-gray-900">
                    {formatDate(subscription.current_period_end)}
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <CreditCard className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-gray-500">Scans Remaining</div>
                  <div className="text-base font-semibold text-gray-900">
                    {remainingScans} of {plan?.scan_limit || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Usage this period</span>
              <span className="text-sm font-semibold text-gray-900">{usagePercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  usagePercentage >= 90
                    ? 'bg-red-500'
                    : usagePercentage >= 70
                    ? 'bg-yellow-400'
                    : 'bg-[#A4D65E]'
                }`}
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
          </div>

          {!subscription.cancel_at_period_end && subscription.subscription_status !== 'canceled' && (
            <div className="border-t border-gray-200 pt-4 flex flex-wrap gap-3">
              <button
                onClick={onManagePayment}
                className="px-6 py-2 bg-[#0078AE] text-white rounded-lg hover:bg-[#006494] transition-colors font-medium"
              >
                Manage Payment Method
              </button>
              <button
                onClick={onCancelSubscription}
                className="px-6 py-2 bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors font-medium"
              >
                Cancel Subscription
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
