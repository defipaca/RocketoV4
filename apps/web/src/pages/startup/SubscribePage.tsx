import { subscriptionsService, profilesService } from "@rocketo/data";
import { Button, Card, CardContent } from "@rocketo/ui";
import { CheckCircle, Star, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SubscribePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [startupId, setStartupId] = useState<string | null>(null);
  const selectedPlan = searchParams.get('plan') || 'starter';

  useEffect(() => {
    (async () => {
      if (!user) return;
      const startup = await profilesService.getStartupByOwner(user.id);
      if (startup) setStartupId(startup.id);
    })();
  }, [user]);

  const handleSubscribe = async (planId: string, priceId: string) => {
    if (!user || !startupId) return;
    setLoading(true);
    try {
      const session = await subscriptionsService.createCheckoutSession({
        startupId,
        planId,
        priceId,
        successUrl: window.location.origin + "/startup?success=subscription",
        cancelUrl: window.location.href,
      });
      window.location.href = session.url;
    } catch (e: any) {
      alert(e.message || "Failed to start subscription");
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      id: 'starter',
      name: 'Starter Plan',
      price: '$49',
      period: '/month',
      description: 'Perfect for testing the platform',
      priceId: 'price_starter_monthly',
      features: [
        'Up to 5 campaigns per month',
        'Basic analytics',
        'Email support',
        'Up to 100 participants per campaign'
      ]
    },
    {
      id: 'og_lifetime',
      name: 'OG Lifetime Access',
      price: '$99',
      period: ' once',
      originalPrice: '$297',
      description: '67% off - Limited beta offer',
      priceId: 'price_og_lifetime',
      popular: true,
      features: [
        'Unlimited campaign creation',
        'Advanced analytics & insights',
        'Priority support & onboarding',
        'Custom branding & rewards',
        'API access & integrations',
        'Early access to new features',
        'Exclusive OG community access',
        'Beta price lock guarantee'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Choose Your Plan</h1>
          <p className="text-gray-300">Upgrade your startup growth with the right plan for you</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {plans.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.popular ? 'ring-2 ring-emerald-500 scale-105' : ''} bg-gray-800 border-gray-700`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="flex items-center gap-2 px-4 py-1 bg-emerald-500 rounded-full">
                    <Crown className="h-4 w-4 text-white" />
                    <span className="text-sm font-bold text-white">MOST POPULAR</span>
                  </div>
                </div>
              )}
              
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1 mb-2">
                    <span className="text-3xl font-bold text-white">{plan.price}</span>
                    <span className="text-gray-400">{plan.period}</span>
                  </div>
                  {plan.originalPrice && (
                    <div className="text-center mb-2">
                      <span className="text-gray-500 line-through">{plan.originalPrice}</span>
                      <span className="ml-2 text-emerald-400 text-sm font-bold">67% OFF</span>
                    </div>
                  )}
                  <p className="text-gray-300 text-sm">{plan.description}</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  onClick={() => handleSubscribe(plan.id, plan.priceId)}
                  disabled={loading}
                  className={`w-full py-3 font-semibold ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500' 
                      : 'bg-blue-600 hover:bg-blue-500'
                  }`}
                >
                  {loading ? 'Processing...' : `Get ${plan.name}`}
                </Button>

                {plan.popular && (
                  <div className="text-center mt-4">
                    <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm">
                      <Star className="h-4 w-4" />
                      <span>Limited time beta pricing</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>🔒 Secure payment powered by Stripe</p>
          <p className="mt-2">All plans include our 30-day money-back guarantee</p>
        </div>
      </div>
    </div>
  );
}