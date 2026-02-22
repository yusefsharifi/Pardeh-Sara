import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonicalUrl?: string;
  robotsDirective?: string;
  schemaMarkup?: string;
  additionalMetaTags?: Array<{
    name?: string;
    property?: string;
    content: string;
  }>;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl,
  twitterTitle,
  twitterDescription,
  twitterImage,
  canonicalUrl,
  robotsDirective = "index,follow",
  schemaMarkup,
  additionalMetaTags = []
}) => {
  useEffect(() => {
    // Set page title
    if (title) {
      document.title = title;
    }

    // Function to set or update meta tag
    const setMetaTag = (identifier: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let metaTag = document.querySelector(`meta[${attribute}="${identifier}"]`);
      
      if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute(attribute, identifier);
        document.head.appendChild(metaTag);
      }
      
      metaTag.setAttribute('content', content);
    };

    // Function to set link tag
    const setLinkTag = (rel: string, href: string) => {
      let linkTag = document.querySelector(`link[rel="${rel}"]`);
      
      if (!linkTag) {
        linkTag = document.createElement('link');
        linkTag.setAttribute('rel', rel);
        document.head.appendChild(linkTag);
      }
      
      linkTag.setAttribute('href', href);
    };

    // Basic meta tags
    if (description) {
      setMetaTag('description', description);
    }

    if (keywords) {
      setMetaTag('keywords', keywords);
    }

    if (robotsDirective) {
      setMetaTag('robots', robotsDirective);
    }

    // Open Graph tags
    if (ogTitle) {
      setMetaTag('og:title', ogTitle, true);
    }

    if (ogDescription) {
      setMetaTag('og:description', ogDescription, true);
    }

    if (ogImage) {
      setMetaTag('og:image', ogImage, true);
    }

    if (ogUrl) {
      setMetaTag('og:url', ogUrl, true);
    }

    // Always set og:type for better social sharing
    setMetaTag('og:type', 'website', true);

    // Twitter Card tags
    setMetaTag('twitter:card', 'summary_large_image');
    
    if (twitterTitle) {
      setMetaTag('twitter:title', twitterTitle);
    }

    if (twitterDescription) {
      setMetaTag('twitter:description', twitterDescription);
    }

    if (twitterImage) {
      setMetaTag('twitter:image', twitterImage);
    }

    // Canonical URL
    if (canonicalUrl) {
      setLinkTag('canonical', canonicalUrl);
    }

    // Additional meta tags
    additionalMetaTags.forEach(tag => {
      if (tag.name) {
        setMetaTag(tag.name, tag.content);
      } else if (tag.property) {
        setMetaTag(tag.property, tag.content, true);
      }
    });

    // Schema markup
    if (schemaMarkup) {
      let schemaScript = document.querySelector('script[type="application/ld+json"]');
      
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.setAttribute('type', 'application/ld+json');
        document.head.appendChild(schemaScript);
      }
      
      try {
        // Validate JSON before setting
        JSON.parse(schemaMarkup);
        schemaScript.innerHTML = schemaMarkup;
      } catch (error) {
        console.error('Invalid Schema JSON:', error);
      }
    }

    // Cleanup function to remove meta tags when component unmounts
    return () => {
      // Note: We don't remove meta tags on unmount as they should persist
      // across route changes for SPA behavior
    };
  }, [
    title,
    description,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    ogUrl,
    twitterTitle,
    twitterDescription,
    twitterImage,
    canonicalUrl,
    robotsDirective,
    schemaMarkup,
    additionalMetaTags
  ]);

  // This component doesn't render anything visible
  return null;
};

export default SEOHead;

// Helper function to generate product schema
export const generateProductSchema = (product: {
  name: string;
  description: string;
  image: string;
  price: number;
  currency: string;
  availability: string;
  brand?: string;
  category?: string;
}) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "image": product.image,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "فروشگاه پرده‌های مدرن"
    },
    "category": product.category,
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": product.currency,
      "price": product.price,
      "availability": `https://schema.org/${product.availability}`,
      "seller": {
        "@type": "Organization",
        "name": "فروشگاه پرده‌های مدرن"
      }
    }
  });
};

// Helper function to generate organization schema
export const generateOrganizationSchema = () => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "فروشگاه پرده‌های مدرن",
    "url": window.location.origin,
    "logo": `${window.location.origin}/logo.png`,
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+98-21-88776655",
      "contactType": "customer service",
      "availableLanguage": "Persian"
    },
    "sameAs": [
      "https://instagram.com/modern-curtains",
      "https://t.me/modern-curtains"
    ]
  });
};

// Helper function to generate breadcrumb schema
export const generateBreadcrumbSchema = (breadcrumbs: Array<{name: string, url: string}>) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `${window.location.origin}${item.url}`
    }))
  });
};

// Helper function to generate FAQ schema
export const generateFAQSchema = (faqs: Array<{question: string, answer: string}>) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  });
};
