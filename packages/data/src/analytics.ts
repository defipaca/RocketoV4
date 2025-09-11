import { supabase } from "./client";

export interface AnalyticsEvent {
  id?: string;
  user_id?: string;
  event_type: string;
  event_data: Record<string, any>;
  page_url?: string;
  user_agent?: string;
  timestamp?: string;
  session_id?: string;
}

export interface UserBehaviorEvent {
  action: string;
  category: 'navigation' | 'engagement' | 'conversion' | 'error' | 'feature_usage';
  label?: string;
  value?: number;
  metadata?: Record<string, any>;
}

class AnalyticsService {
  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeSession();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async initializeSession() {
    try {
      await this.track('session_start', {
        category: 'navigation',
        metadata: {
          referrer: document.referrer,
          landing_page: window.location.href,
          screen_resolution: `${screen.width}x${screen.height}`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
        }
      });
    } catch (error) {
      console.warn('Failed to initialize analytics session:', error);
    }
  }

  setUserId(userId: string) {
    this.userId = userId;
    this.track('user_identified', {
      category: 'engagement',
      metadata: { user_id: userId }
    });
  }

  async track(action: string, event: UserBehaviorEvent) {
    try {
      const analyticsEvent: AnalyticsEvent = {
        user_id: this.userId,
        event_type: action,
        event_data: {
          action,
          category: event.category,
          label: event.label,
          value: event.value,
          ...event.metadata,
        },
        page_url: window.location.href,
        user_agent: navigator.userAgent,
        session_id: this.sessionId,
        timestamp: new Date().toISOString(),
      };

      // Store in Supabase
      const { error } = await supabase
        .from('analytics_events')
        .insert([analyticsEvent]);

      if (error) {
        console.warn('Analytics tracking failed:', error);
      }

      // Also log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.log('📊 Analytics Event:', action, event);
      }
    } catch (error) {
      console.warn('Analytics tracking error:', error);
    }
  }

  // Beta-specific tracking methods
  async trackPageView(pageName: string, metadata?: Record<string, any>) {
    await this.track('page_view', {
      category: 'navigation',
      label: pageName,
      metadata: {
        page_name: pageName,
        timestamp: Date.now(),
        ...metadata
      }
    });
  }

  async trackUserAction(action: string, category: UserBehaviorEvent['category'], metadata?: Record<string, any>) {
    await this.track(action, {
      category,
      metadata: {
        timestamp: Date.now(),
        ...metadata
      }
    });
  }

  async trackConversion(conversionType: string, value?: number, metadata?: Record<string, any>) {
    await this.track('conversion', {
      category: 'conversion',
      label: conversionType,
      value,
      metadata: {
        conversion_type: conversionType,
        conversion_value: value,
        timestamp: Date.now(),
        ...metadata
      }
    });
  }

  async trackError(errorType: string, errorMessage: string, metadata?: Record<string, any>) {
    await this.track('error', {
      category: 'error',
      label: errorType,
      metadata: {
        error_type: errorType,
        error_message: errorMessage,
        timestamp: Date.now(),
        stack_trace: new Error().stack,
        ...metadata
      }
    });
  }

  async trackFeatureUsage(featureName: string, metadata?: Record<string, any>) {
    await this.track('feature_usage', {
      category: 'feature_usage',
      label: featureName,
      metadata: {
        feature_name: featureName,
        timestamp: Date.now(),
        ...metadata
      }
    });
  }

  // Beta feedback collection
  async trackBetaFeedback(feedbackType: 'bug' | 'feature_request' | 'general', feedback: string, rating?: number) {
    await this.track('beta_feedback', {
      category: 'engagement',
      label: feedbackType,
      value: rating,
      metadata: {
        feedback_type: feedbackType,
        feedback_text: feedback,
        rating,
        timestamp: Date.now(),
      }
    });
  }

  // User journey tracking
  async trackUserJourney(step: string, metadata?: Record<string, any>) {
    await this.track('user_journey', {
      category: 'engagement',
      label: step,
      metadata: {
        journey_step: step,
        timestamp: Date.now(),
        ...metadata
      }
    });
  }
}

// Singleton instance
export const analytics = new AnalyticsService();

// Helper hooks for React components
export const useAnalytics = () => {
  const trackClick = (elementName: string, metadata?: Record<string, any>) => {
    analytics.trackUserAction('click', 'engagement', {
      element: elementName,
      ...metadata
    });
  };

  const trackFormSubmit = (formName: string, success: boolean, metadata?: Record<string, any>) => {
    analytics.trackUserAction('form_submit', success ? 'conversion' : 'error', {
      form_name: formName,
      success,
      ...metadata
    });
  };

  const trackModalOpen = (modalName: string, metadata?: Record<string, any>) => {
    analytics.trackUserAction('modal_open', 'engagement', {
      modal_name: modalName,
      ...metadata
    });
  };

  const trackSearch = (searchTerm: string, resultsCount: number, metadata?: Record<string, any>) => {
    analytics.trackUserAction('search', 'engagement', {
      search_term: searchTerm,
      results_count: resultsCount,
      ...metadata
    });
  };

  return {
    trackClick,
    trackFormSubmit,
    trackModalOpen,
    trackSearch,
    trackPageView: analytics.trackPageView.bind(analytics),
    trackConversion: analytics.trackConversion.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    trackFeatureUsage: analytics.trackFeatureUsage.bind(analytics),
    trackBetaFeedback: analytics.trackBetaFeedback.bind(analytics),
    trackUserJourney: analytics.trackUserJourney.bind(analytics),
  };
};
