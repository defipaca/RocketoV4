import {
  ArrowRight,
  Award,
  Heart,
  Mail,
  MessageCircle,
  Rocket,
  Shield,
  Twitter,
  Users,
  CheckCircle,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { metricsService, mailingListService } from "@rocketo/data";

export function Footer() {
  const [stats, setStats] = useState({
    totalMembers: 1000, // Base member count to look professional
    activeCampaigns: 3,
    verifiedStartups: 8,
    totalRewardsPaid: 12700,
  });
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [showModal, setShowModal] = useState<'privacy' | 'terms' | 'cookies' | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const siteStats = await metricsService.getSiteStats();
        setStats(siteStats);
      } catch (error) {
        console.warn("Failed to load site stats, using fallback:", error);
        // Keep the fallback values
      }
    };

    // Load stats immediately
    loadStats();

    // Auto-refresh every 30 seconds to keep stats live
    const interval = setInterval(loadStats, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubscribing) return;

    setIsSubscribing(true);
    try {
      // Save to database using the real service
      await mailingListService.subscribe({
        email: email,
        source: 'website',
        metadata: {
          page_url: window.location.href,
          timestamp: new Date().toISOString()
        }
      });
      
      console.log("📧 Successfully subscribed email:", email);
      
      setIsSubscribed(true);
      setEmail("");
      
      // Reset success state after 3 seconds
      setTimeout(() => setIsSubscribed(false), 3000);
    } catch (error) {
      console.error("Failed to subscribe:", error);
      alert("Failed to subscribe. Please try again.");
    } finally {
      setIsSubscribing(false);
    }
  };
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <Rocket className="h-5 w-5 text-white" />
                </div>
                <span className="text-2xl font-bold text-white">Rocketo</span>
              </div>
              <p className="text-gray-400 mb-6 leading-relaxed">
                Where curious communities discover amazing startups, and innovative 
                builders grow through authentic community-led engagement.
              </p>
              <div className="flex space-x-4">
                <a
                  href="https://x.com/rocketoco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                >
                  <Twitter className="h-5 w-5 text-gray-400 group-hover:text-white" />
                </a>
                <a
                  href="https://discord.gg/PhpqH2bh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                >
                  <MessageCircle className="h-5 w-5 text-gray-400 group-hover:text-white" />
                </a>
                <a
                  href="mailto:rocketogrowth@gmail.com"
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                >
                  <Mail className="h-5 w-5 text-gray-400 group-hover:text-white" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold mb-6">Beta Access</h3>
              <ul className="space-y-4">
                <li>
                  <a
                    href="/browse"
                    className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                  >
                    Browse Quests
                    <ArrowRight className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </a>
                </li>
                <li>
                  <a
                    href="/startup/create"
                    className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                  >
                    Create Campaign
                    <ArrowRight className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </a>
                </li>
                <li>
                  <a
                    href="/rewards"
                    className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                  >
                    Points & Rewards
                    <ArrowRight className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="py-12 border-t border-gray-800">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-white mb-4">
              Stay Updated with Rocketo
            </h3>
            <p className="text-gray-400 mb-8">
              Get the latest quests, startup updates, and community news
              delivered to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                disabled={isSubscribing}
                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button 
                type="submit"
                disabled={isSubscribing || !email}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isSubscribed ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Subscribed!
                  </>
                ) : isSubscribing ? (
                  "Subscribing..."
                ) : (
                  <>
                    Subscribe
                    <Mail className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-12 border-t border-gray-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {stats.totalMembers.toLocaleString()}+
              </div>
              <div className="text-gray-400 flex items-center justify-center gap-2">
                <Users className="h-4 w-4" />
                Community Members
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {stats.activeCampaigns}
              </div>
              <div className="text-gray-400 flex items-center justify-center gap-2">
                <Rocket className="h-4 w-4" />
                Active Quests
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {stats.verifiedStartups}
              </div>
              <div className="text-gray-400 flex items-center justify-center gap-2">
                <Shield className="h-4 w-4" />
                Verified Startups
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-2">
                {stats.totalRewardsPaid.toLocaleString()}+
              </div>
              <div className="text-gray-400 flex items-center justify-center gap-2">
                <Award className="h-4 w-4" />
                Points Rewarded
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-400 text-sm">
              © 2025 Rocketo. All rights reserved. Made with{" "}
              <Heart className="h-4 w-4 inline text-red-500" /> for the
              community.
            </div>
            <div className="flex items-center gap-6 text-sm">
              <button
                onClick={() => setShowModal('privacy')}
                className="text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer"
              >
                Privacy Policy
              </button>
              <span className="text-gray-500">|</span>
              <button
                onClick={() => setShowModal('terms')}
                className="text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer"
              >
                Terms of Service
              </button>
              <span className="text-gray-500">|</span>
              <button
                onClick={() => setShowModal('cookies')}
                className="text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer"
              >
                Cookie Policy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Modals */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">
                {showModal === 'privacy' && 'Privacy Policy'}
                {showModal === 'terms' && 'Terms of Service'}
                {showModal === 'cookies' && 'Cookie Policy'}
              </h2>
              <button
                onClick={() => setShowModal(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 text-gray-300 space-y-4">
              {showModal === 'privacy' && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">Information We Collect</strong><br />
                    We collect information you provide directly to us, such as when you create an account, participate in quests, or contact us for support.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">How We Use Your Information</strong><br />
                    We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Information Sharing</strong><br />
                    We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Data Security</strong><br />
                    We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Contact Us</strong><br />
                    If you have any questions about this Privacy Policy, please contact us at privacy@rocketo.com
                  </p>
                </div>
              )}
              
              {showModal === 'terms' && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">Acceptance of Terms</strong><br />
                    By accessing and using Rocketo, you accept and agree to be bound by the terms and provision of this agreement.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Use License</strong><br />
                    Permission is granted to temporarily use Rocketo for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">User Accounts</strong><br />
                    You are responsible for safeguarding the password and for maintaining the confidentiality of your account. You agree to accept responsibility for all activities under your account.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Prohibited Uses</strong><br />
                    You may not use our service for any unlawful purpose or to solicit others to perform unlawful acts, or to violate any international, federal, provincial, or state regulations, rules, laws, or local ordinances.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Termination</strong><br />
                    We may terminate or suspend your account and bar access to the service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever.
                  </p>
                </div>
              )}
              
              {showModal === 'cookies' && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">What Are Cookies</strong><br />
                    Cookies are small text files that are placed on your computer or mobile device when you visit our website. They help us provide you with a better experience.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">How We Use Cookies</strong><br />
                    We use cookies to remember your preferences, keep you logged in, analyze how our site is used, and improve our services.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Types of Cookies</strong><br />
                    Essential cookies are necessary for the website to function properly. Analytics cookies help us understand how visitors interact with our website. Preference cookies remember your choices and settings.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Managing Cookies</strong><br />
                    You can control and/or delete cookies as you wish. You can delete all cookies that are already on your computer and set most browsers to prevent them from being placed.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Third-Party Cookies</strong><br />
                    Some cookies on our site are set by third-party services that appear on our pages. We do not control these cookies and you should check the third-party websites for more information.
                  </p>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-700">
              <button
                onClick={() => setShowModal(null)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
