// src/lib/seo/static-schemas.js

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jahanmarket.com";

/**
 * Organization Schema for About page or Site-wide branding
 */
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "جهان مارکت",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: "فروشگاه اینترنتی جهان مارکت، مرجع تخصصی خرید آنلاین کالا",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+98-21-12345678",
      contactType: "customer service",
      areaServed: "IR",
      availableLanguage: ["Persian"],
    },
    sameAs: [
      "https://instagram.com/jahanmarket",
      "https://t.me/jahanmarket",
    ],
  };
}

/**
 * FAQ Schema - Renders expandable rich snippets in Google search results
 */
export function getFaqSchema(faqList) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
