// Google Analytics 4 integration
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export const GA_TRACKING_ID = import.meta.env.VITE_GA_TRACKING_ID;

// Initialize Google Analytics
export const initGA = () => {
  if (!GA_TRACKING_ID) {
    console.warn('Google Analytics tracking ID not found');
    return;
  }

  // Load Google Analytics script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', GA_TRACKING_ID, {
    page_title: document.title,
    page_location: window.location.href,
  });

  console.log('✅ Google Analytics initialized');
};

// Track page views
export const trackPageView = (url: string, title?: string) => {
  if (!window.gtag) return;

  window.gtag('config', GA_TRACKING_ID, {
    page_path: url,
    page_title: title || document.title,
  });
};

// Track custom events
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  if (!window.gtag) return;

  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Track conversions
export const trackConversion = (conversionType: string, value?: number, currency = 'USD') => {
  if (!window.gtag) return;

  window.gtag('event', 'conversion', {
    send_to: `${GA_TRACKING_ID}/${conversionType}`,
    value: value,
    currency: currency,
  });
};

// Track user properties
export const setUserProperties = (properties: Record<string, any>) => {
  if (!window.gtag) return;

  window.gtag('config', GA_TRACKING_ID, {
    custom_map: properties,
  });
};

// Track user signup
export const trackSignup = (method: string) => {
  trackEvent('sign_up', 'engagement', method);
};

// Track user login
export const trackLogin = (method: string) => {
  trackEvent('login', 'engagement', method);
};

// Track quest completion
export const trackQuestCompletion = (questId: string, points: number) => {
  trackEvent('quest_completed', 'engagement', questId, points);
};

// Track campaign creation
export const trackCampaignCreation = (campaignId: string, budget: number) => {
  trackEvent('campaign_created', 'conversion', campaignId, budget);
};

// Track subscription
export const trackSubscription = (planId: string, value: number) => {
  trackEvent('purchase', 'ecommerce', planId, value);
  trackConversion('subscription', value);
};

// Track beta feedback
export const trackBetaFeedback = (feedbackType: string, rating?: number) => {
  trackEvent('beta_feedback', 'engagement', feedbackType, rating);
};
