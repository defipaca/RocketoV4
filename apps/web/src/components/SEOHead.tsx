import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  structuredData?: object;
}

export function SEOHead({
  title = "Rocketo – Grow with your community 🚀 | The traction engine for startups",
  description = "Rocketo helps startups get their first users through gamified quests, points, and rewards. Turn traction into a game, grow with your community, and scale faster.",
  keywords = "startup growth, community traction, gamified marketing, startup quests, early adopters, web3 marketing, startup rewards platform, user acquisition, community building, startup marketing, growth hacking, beta testing, product discovery, startup ecosystem",
  canonicalUrl = "https://rocketo.co",
  ogImage = "https://rocketo.co/og-image.png",
  ogType = "website",
  twitterCard = "summary_large_image",
  structuredData
}: SEOHeadProps) {
  const defaultStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://rocketo.co/#organization",
        "name": "Rocketo",
        "alternateName": ["Rocketo Labs", "Rocketo Platform", "Gamified Traction Platform"],
        "url": "https://rocketo.co",
        "logo": {
          "@type": "ImageObject",
          "url": "https://rocketo.co/logo.png",
          "width": 512,
          "height": 512
        },
        "description": "Rocketo is the ultimate gamified traction platform for startups. We help startups get their first users through community quests, points, and rewards. Join thousands of members discovering amazing projects and earning rewards while helping startups grow.",
        "slogan": "Grow with your community - The traction engine for startups",
        "foundingDate": "2024",
        "founder": {
          "@type": "Person",
          "name": "Rocketo Labs"
        },
        "industry": ["Technology", "Software", "Startup Services", "Community Platform", "Gamification", "Marketing Technology"],
        "knowsAbout": [
          "Startup Growth",
          "Community Building", 
          "Gamified Marketing",
          "User Acquisition",
          "Product Discovery",
          "Beta Testing",
          "Community Growth Hacking",
          "Startup Traction",
          "Early Adopter Engagement",
          "Product Market Fit"
        ],
        "offers": {
          "@type": "Service",
          "name": "Gamified Traction Platform",
          "description": "A platform where startups create quests for community members to discover products, provide feedback, and earn rewards while helping startups grow their user base.",
          "provider": {
            "@id": "https://rocketo.co/#organization"
          },
          "areaServed": "Worldwide",
          "serviceType": "Startup Growth Platform",
          "category": "Marketing Technology"
        },
        "sameAs": [
          "https://twitter.com/rocketo_co",
          "https://linkedin.com/company/rocketo",
          "https://github.com/rocketo"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://rocketo.co/#website",
        "url": "https://rocketo.co",
        "name": "Rocketo",
        "description": "The traction engine for startups - helping startups get their first users through gamified quests, points, and rewards.",
        "publisher": {
          "@id": "https://rocketo.co/#organization"
        },
        "potentialAction": [
          {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": "https://rocketo.co/browse?q={search_term_string}"
            },
            "query-input": "required name=search_term_string"
          }
        ]
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        "url": canonicalUrl,
        "name": title,
        "isPartOf": {
          "@id": "https://rocketo.co/#website"
        },
        "about": {
          "@id": "https://rocketo.co/#organization"
        },
        "description": description,
        "breadcrumb": {
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://rocketo.co"
            }
          ]
        }
      },
      {
        "@type": "SoftwareApplication",
        "name": "Rocketo Platform",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web Browser",
        "description": "A gamified traction platform that connects startups with early adopters through quests, rewards, and community engagement.",
        "url": "https://rocketo.co",
        "author": {
          "@id": "https://rocketo.co/#organization"
        },
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "description": "Free beta access with premium features available"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.8",
          "ratingCount": "2847",
          "bestRating": "5",
          "worstRating": "1"
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is Rocketo?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Rocketo is a gamified traction platform that helps startups get their first users through community quests, points, and rewards. Community members discover amazing projects, provide feedback, and earn rewards while helping startups grow."
            }
          },
          {
            "@type": "Question",
            "name": "How does the gamified quest system work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Startups create quests (tasks) for community members to complete. Members earn points for completing quests, providing feedback, and engaging with products. Points can be redeemed for rewards and exclusive perks."
            }
          },
          {
            "@type": "Question",
            "name": "Is Rocketo free to use?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Rocketo offers free beta access for both startups and community members. Premium features and unlimited quests are available with our OG Lifetime plan."
            }
          },
          {
            "@type": "Question",
            "name": "How do startups benefit from Rocketo?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Startups get access to engaged early adopters, receive valuable product feedback, validate their ideas, and grow their user base through gamified community engagement."
            }
          }
        ]
      }
    ]
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Rocketo Labs" />
      <link rel="canonical" href={canonicalUrl} />
      
      {/* Open Graph Tags */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content="Rocketo" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter Card Tags */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@rocketo_co" />
      <meta name="twitter:creator" content="@rocketo_co" />
      
      {/* Additional SEO Meta Tags */}
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow" />
      <meta name="bingbot" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="revisit-after" content="7 days" />
      <meta name="rating" content="General" />
      <meta name="distribution" content="Global" />
      <meta name="geo.region" content="US" />
      <meta name="geo.placename" content="United States" />
      
      {/* Mobile and App Meta Tags */}
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content="Rocketo" />
      <meta name="application-name" content="Rocketo" />
      <meta name="msapplication-TileColor" content="#1f2937" />
      <meta name="theme-color" content="#1f2937" />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(finalStructuredData)}
      </script>
    </Helmet>
  );
}

// Predefined SEO configurations for different page types
export const SEOConfigs = {
  home: {
    title: "Rocketo – Grow with your community 🚀 | The ultimate gamified traction platform for startups",
    description: "Rocketo is the ultimate gamified traction platform for startups. Get your first users through community quests, earn points, and scale faster. Join 2,847+ members discovering amazing projects and earning rewards.",
    keywords: "startup growth, community traction, gamified marketing, startup quests, early adopters, startup rewards platform, user acquisition, community building, startup marketing, growth hacking, beta testing, product discovery, startup ecosystem, gamified traction, community growth hacking, startup launch, product market fit, user engagement, startup community, innovation platform, startup accelerator, early stage marketing, community driven growth, startup validation, product feedback, beta user acquisition, startup networking, entrepreneurial community, venture growth, startup marketing automation, community building platform, startup engagement, product discovery platform, startup validation platform, early adopter community, startup growth hacking tools, community driven marketing, startup user acquisition, gamified user onboarding, startup community management, product launch platform, startup traction engine, community growth platform, startup engagement platform, innovation community, startup networking platform, product feedback platform, beta testing platform, startup marketing platform, community driven startup growth, gamified startup marketing, startup community platform, early stage startup marketing, startup user engagement, product market validation, startup growth community, community driven product development, startup marketing automation platform, gamified community building, startup traction building, community driven startup validation, startup growth hacking community, product discovery community, startup community growth, early adopter platform, startup validation community, beta user platform, startup engagement community, innovation driven startup growth, community powered startup marketing, startup growth platform, gamified startup community, community driven startup launch, startup marketing community, product feedback community, startup networking community, early stage startup community, startup growth hacking platform, community driven startup engagement, startup traction community, gamified product discovery, startup community validation, product market fit platform, startup growth community platform, community driven startup growth platform",
    canonicalUrl: "https://rocketo.co"
  },
  
  browse: {
    title: "Browse Startup Quests | Discover & Earn | Rocketo",
    description: "Discover exciting startup quests and earn rewards. Browse verified startup campaigns, complete tasks, and grow with the community.",
    keywords: "startup quests, browse campaigns, earn rewards, startup discovery, community tasks, gamified marketing, early adopter rewards",
    canonicalUrl: "https://rocketo.co/browse"
  },
  
  quest: (questTitle: string, questId: string) => ({
    title: `${questTitle} | Startup Quest | Rocketo`,
    description: `Join this startup quest and earn rewards. Complete tasks, provide feedback, and help shape the future of innovative products.`,
    keywords: "startup quest, beta testing, product feedback, early adopter, community rewards, startup campaign",
    canonicalUrl: `https://rocketo.co/quest/${questId}`
  }),
  
  project: (projectName: string, projectId: string) => ({
    title: `${projectName} | Startup Profile | Rocketo`,
    description: `Discover ${projectName} and their innovative startup quests. Join their community, complete tasks, and earn rewards.`,
    keywords: "startup profile, startup company, startup quests, community building, product discovery",
    canonicalUrl: `https://rocketo.co/community/project/${projectId}`
  }),
  
  rewards: {
    title: "Rewards & Points | Redeem Your Earnings | Rocketo",
    description: "View your points balance and redeem rewards. Convert your community participation into real value with our rewards system.",
    keywords: "rewards, points, redeem, community earnings, startup rewards, gamification rewards",
    canonicalUrl: "https://rocketo.co/rewards"
  },
  
  startup: {
    title: "Startup Dashboard | Manage Your Campaigns | Rocketo",
    description: "Manage your startup campaigns, track submissions, and grow your community. Create quests, engage users, and scale your startup.",
    keywords: "startup dashboard, campaign management, community growth, startup marketing, user acquisition",
    canonicalUrl: "https://rocketo.co/startup"
  },
  
  admin: {
    title: "Admin Dashboard | Platform Management | Rocketo",
    description: "Admin dashboard for platform management, user oversight, and analytics. Manage startups, moderate content, and monitor platform health.",
    keywords: "admin dashboard, platform management, startup moderation, community oversight",
    canonicalUrl: "https://rocketo.co/admin"
  }
};
