/** @format */

import { mailingListService } from "@rocketo/data";
import { useNotificationContext } from "@rocketo/ui";
import { CheckCircle, Mail, Rocket, Twitter, X } from "lucide-react";
import { useState } from "react";

export function Footer() {
  const { showError } = useNotificationContext();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [showModal, setShowModal] = useState<
    "privacy" | "terms" | "cookies" | null
  >(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubscribing) return;

    setIsSubscribing(true);
    try {
      // Save to database using the real service
      await mailingListService.subscribe({
        email: email,
        source: "website",
        metadata: {
          page_url: window.location.href,
          timestamp: new Date().toISOString(),
        },
      });

      setIsSubscribed(true);
      setEmail("");

      // Reset success state after 3 seconds
      setTimeout(() => setIsSubscribed(false), 3000);
    } catch (error) {
      console.error("Failed to subscribe:", error);
      showError(
        "Subscription Failed",
        "Failed to subscribe. Please try again."
      );
    } finally {
      setIsSubscribing(false);
    }
  };
  return (
    <footer
      className="relative overflow-hidden"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Top Border Gradient */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(0, 255, 136, 0.3) 20%, rgba(0, 255, 170, 0.5) 50%, rgba(0, 255, 136, 0.3) 80%, transparent)",
        }}
      />

      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {/* Brand Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="flex items-center justify-center w-8 h-8 rounded-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                  }}
                >
                  <Rocket className="w-5 h-5 text-black" />
                </div>
                <span className="text-2xl font-bold text-white">Rocketo</span>
              </div>
              <p className="mb-6 text-sm leading-relaxed text-gray-400">
                Where curious communities discover amazing startups through
                meaningful quests and real rewards.
              </p>
              <div className="flex space-x-3">
                <a
                  href="https://x.com/rocketoco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 border rounded-lg bg-gray-800/60 hover:bg-gray-700 border-gray-700/50 group"
                >
                  <Twitter className="w-4 h-4 text-gray-400 group-hover:text-cyan-400" />
                </a>
                <a
                  href="https://discord.gg/qqsBY9n7Kb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 border rounded-lg bg-gray-800/60 hover:bg-gray-700 border-gray-700/50 group"
                >
                  <svg
                    className="w-4 h-4 text-gray-400 group-hover:text-indigo-400"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </a>
                <a
                  href="mailto:rocketogrowth@gmail.com"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 border rounded-lg bg-gray-800/60 hover:bg-gray-700 border-gray-700/50 group"
                >
                  <Mail className="w-4 h-4 text-gray-400 group-hover:text-emerald-400" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white">
                Quick Links
              </h3>
              <ul className="space-y-3">
                <li>
                  <a
                    href="/browse"
                    className="text-sm text-gray-400 transition-colors duration-200 hover:text-emerald-400"
                  >
                    Browse Quests
                  </a>
                </li>
                <li>
                  <a
                    href="/startup/create"
                    className="text-sm text-gray-400 transition-colors duration-200 hover:text-emerald-400"
                  >
                    Create Campaign
                  </a>
                </li>
                <li>
                  <a
                    href="/rewards"
                    className="text-sm text-gray-400 transition-colors duration-200 hover:text-emerald-400"
                  >
                    Rewards
                  </a>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white">
                Stay Updated
              </h3>
              <p className="mb-4 text-sm text-gray-400">
                Get latest quests & updates
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  disabled={isSubscribing}
                  className="px-4 py-2.5 bg-gray-800/60 border border-gray-700/50 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                />
                <button
                  type="submit"
                  disabled={isSubscribing || !email}
                  className="px-4 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: isSubscribed
                      ? "rgba(0, 255, 136, 0.1)"
                      : "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))",
                    color: "#83EFAA",
                    border: "1px solid rgba(0, 255, 136, 0.3)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubscribing && !isSubscribed && email) {
                      e.currentTarget.style.background =
                        "linear-gradient(135deg, rgba(0, 255, 136, 0.15), rgba(0, 255, 170, 0.12))";
                      e.currentTarget.style.borderColor =
                        "rgba(0, 255, 136, 0.5)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubscribed) {
                      e.currentTarget.style.background =
                        "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))";
                      e.currentTarget.style.borderColor =
                        "rgba(0, 255, 136, 0.3)";
                    }
                  }}
                >
                  {isSubscribed ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Subscribed!
                    </>
                  ) : isSubscribing ? (
                    "Subscribing..."
                  ) : (
                    <>
                      Subscribe
                      <Mail className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-gray-800/50">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="text-xs text-gray-500">
              © 2025 Rocketo. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-xs">
              <button
                onClick={() => setShowModal("privacy")}
                className="text-gray-500 transition-colors duration-200 hover:text-gray-300"
              >
                Privacy
              </button>
              <span className="text-gray-700">•</span>
              <button
                onClick={() => setShowModal("terms")}
                className="text-gray-500 transition-colors duration-200 hover:text-gray-300"
              >
                Terms
              </button>
              <span className="text-gray-700">•</span>
              <button
                onClick={() => setShowModal("cookies")}
                className="text-gray-500 transition-colors duration-200 hover:text-gray-300"
              >
                Cookies
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Modals */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">
                {showModal === "privacy" && "Privacy Policy"}
                {showModal === "terms" && "Terms of Service"}
                {showModal === "cookies" && "Cookie Policy"}
              </h2>
              <button
                onClick={() => setShowModal(null)}
                className="text-gray-400 transition-colors hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-gray-300">
              {showModal === "privacy" && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">
                      Information We Collect
                    </strong>
                    <br />
                    We collect information you provide directly to us, such as
                    when you create an account, participate in quests, or
                    contact us for support.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">
                      How We Use Your Information
                    </strong>
                    <br />
                    We use the information we collect to provide, maintain, and
                    improve our services, process transactions, and communicate
                    with you.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Information Sharing</strong>
                    <br />
                    We do not sell, trade, or otherwise transfer your personal
                    information to third parties without your consent, except as
                    described in this policy.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Data Security</strong>
                    <br />
                    We implement appropriate security measures to protect your
                    personal information against unauthorized access,
                    alteration, disclosure, or destruction.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Contact Us</strong>
                    <br />
                    If you have any questions about this Privacy Policy, please
                    contact us at privacy@rocketo.com
                  </p>
                </div>
              )}

              {showModal === "terms" && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">Acceptance of Terms</strong>
                    <br />
                    By accessing and using Rocketo, you accept and agree to be
                    bound by the terms and provision of this agreement.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Use License</strong>
                    <br />
                    Permission is granted to temporarily use Rocketo for
                    personal, non-commercial transitory viewing only. This is
                    the grant of a license, not a transfer of title.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">User Accounts</strong>
                    <br />
                    You are responsible for safeguarding the password and for
                    maintaining the confidentiality of your account. You agree
                    to accept responsibility for all activities under your
                    account.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Prohibited Uses</strong>
                    <br />
                    You may not use our service for any unlawful purpose or to
                    solicit others to perform unlawful acts, or to violate any
                    international, federal, provincial, or state regulations,
                    rules, laws, or local ordinances.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Termination</strong>
                    <br />
                    We may terminate or suspend your account and bar access to
                    the service immediately, without prior notice or liability,
                    under our sole discretion, for any reason whatsoever.
                  </p>
                </div>
              )}

              {showModal === "cookies" && (
                <div className="space-y-4">
                  <p className="text-sm">
                    <strong className="text-white">What Are Cookies</strong>
                    <br />
                    Cookies are small text files that are placed on your
                    computer or mobile device when you visit our website. They
                    help us provide you with a better experience.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">How We Use Cookies</strong>
                    <br />
                    We use cookies to remember your preferences, keep you logged
                    in, analyze how our site is used, and improve our services.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Types of Cookies</strong>
                    <br />
                    Essential cookies are necessary for the website to function
                    properly. Analytics cookies help us understand how visitors
                    interact with our website. Preference cookies remember your
                    choices and settings.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Managing Cookies</strong>
                    <br />
                    You can control and/or delete cookies as you wish. You can
                    delete all cookies that are already on your computer and set
                    most browsers to prevent them from being placed.
                  </p>
                  <p className="text-sm">
                    <strong className="text-white">Third-Party Cookies</strong>
                    <br />
                    Some cookies on our site are set by third-party services
                    that appear on our pages. We do not control these cookies
                    and you should check the third-party websites for more
                    information.
                  </p>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-700">
              <button
                onClick={() => setShowModal(null)}
                className="w-full px-4 py-2 font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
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
