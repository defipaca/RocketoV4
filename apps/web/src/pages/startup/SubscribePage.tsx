import { subscriptionsService, profilesService } from "@rocketo/data";
import { Button, Card, CardContent } from "@rocketo/ui";
import { CheckCircle, Star, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SubscribePage() {
  const { user, updateUserRole } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [startupId, setStartupId] = useState<string | null>(null);
  const [startupLoading, setStartupLoading] = useState(true);
  const selectedPlan = searchParams.get('plan') || 'starter';
  const isSuccess = searchParams.get('success') === 'subscription';

  console.log("🔧 SubscribePage loaded:", { 
    user: user ? { id: user.id, role: user.role, clerkRole: user.clerkRole } : null, 
    selectedPlan,
    searchParams: Object.fromEntries(searchParams.entries())
  });

  // Auto-assign startup role if user doesn't have it
  useEffect(() => {
    if (user && user.clerkRole !== "startup_unverified" && user.clerkRole !== "startup_verified") {
      console.log("🔧 User doesn't have startup role, auto-assigning startup_unverified");
      updateUserRole("startup_unverified");
    }
  }, [user, updateUserRole]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        console.log("🔧 Loading startup profile for user:", user.id);
        const startup = await profilesService.getStartupByOwner(user.id);
        console.log("🔧 Startup profile result:", startup);
        if (startup) {
          setStartupId(startup.id);
        } else {
          console.log("⚠️ No startup profile found, user needs to create one first");
        }
      } catch (error) {
        console.error("❌ Error loading startup profile:", error);
      } finally {
        setStartupLoading(false);
      }
    })();
  }, [user]);

  const handleSubscribe = async (planId: string, priceId: string) => {
    console.log("🔧 handleSubscribe called:", { planId, priceId, user: !!user, startupId });
    
    if (!user) {
      console.error("❌ No user found");
      alert("Please sign in to subscribe");
      return;
    }
    
    if (!startupId) {
      console.error("❌ No startup ID found");
      alert("Please create a startup profile first");
      navigate("/startup/create");
      return;
    }
    
    setLoading(true);
    try {
      console.log("🔧 Creating checkout session...");
      const session = await subscriptionsService.createCheckoutSession({
        startupId,
        planId,
        priceId,
        successUrl: window.location.origin + "/startup/subscribe?success=subscription",
        cancelUrl: window.location.href,
      });
      console.log("✅ Checkout session created:", session);
      window.location.href = session.url;
    } catch (e: any) {
      console.error("❌ Subscription error:", e);
      alert(e.message || "Failed to start subscription");
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      id: 'og_lifetime',
      name: 'OG Lifetime Access',
      price: '$99',
      period: ' once',
      originalPrice: '$297',
      description: '67% off - Limited to 100 slots only',
      priceId: 'price_og_lifetime',
      popular: true,
      slotsLeft: 100, // This will be dynamic in production
      features: [
        'Unlimited campaign creation',
        'Advanced analytics & insights',
        'Priority support & onboarding',
        'Custom branding & rewards',
        'API access & integrations',
        'Early access to new features',
        'Exclusive OG community access',
        'Beta price lock guarantee',
        'Lifetime access - no recurring fees'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Beta Notice */}
        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/30 rounded-xl p-6 mb-8">
          <div className="text-center">
            <div className="text-3xl mb-3">🚀</div>
            <h2 className="text-xl font-bold text-white mb-2">Beta Launch - Early Access</h2>
            <p className="text-gray-300 mb-4">
              We're in beta mode! All features are currently available to everyone. 
              <br />
              <span className="text-blue-300 font-semibold">Premium benefits will be activated after beta testing.</span>
            </p>
            <div className="bg-gray-800/50 rounded-lg p-4 text-sm text-gray-300">
              <p className="mb-2"><strong>What happens when you subscribe:</strong></p>
              <ul className="text-left space-y-1">
                <li>✅ Secure your beta pricing (locked-in for life)</li>
                <li>✅ Get priority access to new features</li>
                <li>✅ Join the exclusive OG community</li>
                <li>⏳ Premium features activate post-beta</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">OG Lifetime Access</h1>
          <p className="text-gray-300">Limited to 100 slots - Secure your lifetime access now</p>
          
          {isSuccess && (
            <div className="mt-4 p-4 bg-green-900/30 border border-green-500/30 rounded-lg">
              <p className="text-green-300 text-sm">
                🎉 <strong>Subscription Successful!</strong> Welcome to the OG community. Your lifetime access is now active.
              </p>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-green-900/30 border border-green-500/30 rounded-lg">
            <p className="text-green-300 text-sm">
              💳 <strong>Live Payments:</strong> Real payments will be processed via Stripe. Secure and encrypted.
            </p>
          </div>
          
          {!startupLoading && !startupId && (
            <div className="mt-4 p-4 bg-yellow-900/30 border border-yellow-500/30 rounded-lg">
              <p className="text-yellow-300 text-sm">
                ⚠️ You need to create a startup profile first to subscribe. 
                <button 
                  onClick={() => navigate("/startup/create")}
                  className="text-yellow-400 hover:text-yellow-300 underline ml-1"
                >
                  Create Profile
                </button>
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <div className="max-w-md w-full">
            {plans.map((plan) => (
              <Card key={plan.id} className={`relative ${plan.popular ? 'ring-2 ring-emerald-500 scale-105' : ''} bg-gray-800 border-gray-700 flex flex-col h-full`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="flex items-center gap-2 px-4 py-1 bg-emerald-500 rounded-full">
                      <Crown className="h-4 w-4 text-white" />
                      <span className="text-sm font-bold text-white">LIMITED SLOTS</span>
                    </div>
                  </div>
                )}
              
              <CardContent className="p-8 flex flex-col h-full">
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
                  
                  {/* Slots Left Display */}
                  <div className="mt-3 p-3 bg-red-900/30 border border-red-500/30 rounded-lg">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-red-400 text-sm font-bold">🔥</span>
                      <span className="text-red-300 text-sm font-bold">
                        Only {plan.slotsLeft} slots left!
                      </span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-3 mb-8 flex-grow">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  <Button 
                    onClick={() => handleSubscribe(plan.id, plan.priceId)}
                    disabled={loading || !startupId || plan.slotsLeft <= 0}
                    className={`w-full py-4 font-semibold ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500' 
                        : 'bg-blue-600 hover:bg-blue-500'
                    } ${!startupId || plan.slotsLeft <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loading ? 'Processing...' : 
                     !startupId ? 'Create Profile First' : 
                     plan.slotsLeft <= 0 ? 'Sold Out' :
                     `Secure Your OG Access - $${plan.price}`}
                  </Button>

                  {plan.popular && (
                    <div className="text-center mt-4">
                      <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm">
                        <Star className="h-4 w-4" />
                        <span>Limited time beta pricing</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            ))}
          </div>
        </div>

        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>🔒 Secure payment powered by Stripe</p>
          <p className="mt-2">All plans include our 30-day money-back guarantee</p>
        </div>
      </div>
    </div>
  );
}