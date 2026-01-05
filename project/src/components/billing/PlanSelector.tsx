import { Check, Loader } from 'lucide-react';
import { useState } from 'react';
import { SubscriptionPlan } from '../../lib/stripe-config';
import { formatCurrency } from '../../lib/stripe-config';
import { createCheckoutSession } from '../../lib/subscriptionService';

interface PlanSelectorProps {
  plans: SubscriptionPlan[];
  currentPlanId?: string;
  onPlanSelected?: () => void;
}

export default function PlanSelector({ plans, currentPlanId, onPlanSelected }: PlanSelectorProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!plan.stripe_price_id) {
      return;
    }

    setLoading(plan.id);
    setError(null);

    try {
      const successUrl = `${window.location.origin}/billing?success=true`;
      const cancelUrl = `${window.location.origin}/billing?canceled=true`;

      const { url } = await createCheckoutSession(
        plan.stripe_price_id,
        successUrl,
        cancelUrl
      );

      if (url) {
        window.location.href = url;
      }
    } catch (err) {
      console.error('Error creating checkout session:', err);
      setError(err instanceof Error ? err.message : 'Failed to create checkout session');
      setLoading(null);
    }
  };

  const sortedPlans = [...plans].sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sortedPlans.map((plan) => {
          const isCurrentPlan = plan.id === currentPlanId;
          const isFree = plan.price_per_month === 0;

          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-md border-2 transition-all hover:shadow-lg ${
                isCurrentPlan ? 'border-[#0078AE]' : 'border-gray-200'
              }`}
            >
              {isCurrentPlan && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[#0078AE] text-white text-xs font-semibold px-4 py-1 rounded-full">
                    Current Plan
                  </span>
                </div>
              )}

              {plan.name === 'Pro' && !isCurrentPlan && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[#A4D65E] text-gray-900 text-xs font-semibold px-4 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>

                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900">
                      {formatCurrency(plan.price_per_month)}
                    </span>
                    <span className="text-gray-600 ml-2">/month</span>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="text-sm text-gray-600 mb-4">
                    <span className="font-semibold text-gray-900">{plan.scan_limit}</span> scans per month
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="w-5 h-5 text-[#A4D65E] mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={isCurrentPlan || isFree || loading === plan.id}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    isCurrentPlan
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : isFree
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                      : 'bg-[#0078AE] text-white hover:bg-[#006494]'
                  }`}
                >
                  {loading === plan.id ? (
                    <span className="flex items-center justify-center">
                      <Loader className="w-5 h-5 animate-spin mr-2" />
                      Processing...
                    </span>
                  ) : isCurrentPlan ? (
                    'Current Plan'
                  ) : isFree ? (
                    'Free Plan'
                  ) : (
                    'Subscribe Now'
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
