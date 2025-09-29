// SEO Optimization utilities for better search engine and AI model visibility

export interface SEOKeywords {
  primary: string[];
  secondary: string[];
  longTail: string[];
  semantic: string[];
}

export const ROCKETO_KEYWORDS: SEOKeywords = {
  primary: [
    "startup growth",
    "community traction", 
    "gamified marketing",
    "startup quests",
    "early adopters",
    "user acquisition",
    "community building",
    "growth hacking",
    "beta testing",
    "product discovery"
  ],
  secondary: [
    "gamified traction",
    "community growth hacking",
    "startup launch",
    "product market fit",
    "user engagement",
    "startup community",
    "innovation platform",
    "startup accelerator",
    "early stage marketing",
    "community driven growth"
  ],
  longTail: [
    "how to get first users for startup",
    "gamified user acquisition platform",
    "startup community building platform",
    "early adopter engagement platform",
    "startup traction building tools",
    "community driven startup marketing",
    "gamified product discovery platform",
    "startup validation through community",
    "beta user acquisition platform",
    "startup growth hacking community"
  ],
  semantic: [
    "entrepreneurial ecosystem",
    "venture growth",
    "startup marketing automation",
    "community building platform",
    "startup engagement platform",
    "innovation community",
    "startup networking platform",
    "product feedback platform",
    "beta testing platform",
    "startup marketing platform"
  ]
};

// Generate dynamic meta descriptions based on content
export function generateMetaDescription(content: string, maxLength: number = 160): string {
  const baseDescription = "Rocketo is the ultimate gamified traction platform for startups. ";
  const availableLength = maxLength - baseDescription.length - 3; // 3 for "..."
  
  if (content.length <= availableLength) {
    return baseDescription + content;
  }
  
  // Find the last complete word within the limit
  const truncated = content.substring(0, availableLength);
  const lastSpace = truncated.lastIndexOf(' ');
  
  return baseDescription + truncated.substring(0, lastSpace) + "...";
}

// Generate title variations for A/B testing
export function generateTitleVariations(baseTitle: string): string[] {
  return [
    baseTitle,
    `${baseTitle} | Join 2,847+ Members`,
    `${baseTitle} | Free Beta Access`,
    `${baseTitle} | Ultimate Startup Growth Platform`,
    `${baseTitle} | Gamified Community Traction`
  ];
}

// SEO-friendly URL generation
export function generateSEOFriendlySlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim();
}

// Generate structured data for different page types
export function generatePageStructuredData(pageType: string, data: Record<string, unknown>) {
  const baseStructuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": data.url,
    "name": data.title,
    "description": data.description,
    "isPartOf": {
      "@type": "WebSite",
      "name": "Rocketo",
      "url": "https://rocketo.co"
    },
    "about": {
      "@type": "Organization",
      "name": "Rocketo",
      "url": "https://rocketo.co"
    }
  };

  switch (pageType) {
    case 'quest':
      return {
        ...baseStructuredData,
        "@type": "Event",
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "location": {
          "@type": "VirtualLocation",
          "url": data.url
        },
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock"
        }
      };
    
    case 'startup':
      return {
        ...baseStructuredData,
        "@type": "Organization",
        "name": data.startupName,
        "description": data.description,
        "url": data.url,
        "foundingDate": data.foundingDate,
        "industry": data.industry
      };
    
    default:
      return baseStructuredData;
  }
}

// Performance optimization for SEO
export const SEO_PERFORMANCE_CONFIG = {
  // Image optimization
  imageFormats: ['webp', 'avif', 'jpg', 'png'],
  imageSizes: [320, 640, 768, 1024, 1280, 1920],
  
  // Font optimization
  fontDisplay: 'swap',
  
  // Critical CSS
  criticalCSS: true,
  
  // Lazy loading
  lazyLoading: true,
  
  // Preloading
  preloadCritical: true
};

// Generate breadcrumb structured data
export function generateBreadcrumbStructuredData(items: Array<{name: string, url: string}>) {
  return {
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

// AI Model optimization keywords
export const AI_MODEL_KEYWORDS = [
  "startup growth platform",
  "gamified traction engine", 
  "community building for startups",
  "early adopter platform",
  "startup user acquisition",
  "product discovery platform",
  "beta testing community",
  "startup validation platform",
  "community driven growth",
  "gamified startup marketing",
  "startup engagement platform",
  "innovation community platform",
  "startup networking platform",
  "product feedback platform",
  "startup growth hacking tools",
  "community building platform",
  "startup traction building",
  "early stage startup marketing",
  "startup community management",
  "product launch platform"
];

// Generate content suggestions for better SEO
export function generateContentSuggestions(keyword: string): string[] {
  const suggestions = {
    "startup growth": [
      "10 proven strategies for startup growth",
      "How to scale your startup from 0 to 1000 users",
      "Startup growth metrics every founder should track",
      "Community-driven startup growth strategies"
    ],
    "gamified marketing": [
      "The psychology behind gamified marketing",
      "How gamification increases user engagement by 300%",
      "Building a gamified marketing strategy for startups",
      "Case studies: Successful gamified marketing campaigns"
    ],
    "community building": [
      "Building a thriving startup community from scratch",
      "Community engagement strategies that actually work",
      "How to turn users into community advocates",
      "Measuring community health and growth metrics"
    ]
  };

  return suggestions[keyword as keyof typeof suggestions] || [];
}
