import { subscriptionsService, profilesService } from "@rocketo/data";
import { Button, Card, CardContent } from "@rocketo/ui";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SubscribePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [startupId, setStartupId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const startup = await profilesService.getStartupByOwner(user.id);
      if (startup) setStartupId(startup.id);
    })();
  }, [user]);

  const handleSubscribe = async () => {
    if (!user || !startupId) return;
    setLoading(true);
    try {
      const session = await subscriptionsService.createCheckoutSession({
        startupId,
        planId: "starter-monthly",
        successUrl: window.location.origin + "/startup",
        cancelUrl: window.location.href,
      });
      window.location.href = session.url;
    } catch (e: any) {
      alert(e.message || "Failed to start subscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Card>
        <CardContent className="p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Subscribe</h1>
          <p className="text-gray-300 mb-6">Unlock multiple live quests and higher monthly points.</p>

          <div className="border border-gray-700 rounded-lg p-4 bg-gray-800 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-white font-medium">Starter Plan</div>
                <div className="text-gray-400 text-sm">Monthly points credits and higher caps</div>
              </div>
              <div className="text-blue-400 font-bold">$49/mo</div>
            </div>
          </div>

          <Button onClick={handleSubscribe} loading={loading} className="w-full">Proceed to Checkout</Button>
        </CardContent>
      </Card>
    </div>
  );
}



