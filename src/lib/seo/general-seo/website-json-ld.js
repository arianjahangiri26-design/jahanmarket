import { seoConfig } from "@/lib/seo/seo-config";

export function getWebsiteJsonLd() {
  const baseUrl = seoConfig?.siteUrl || "https://jahanmarket.com";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        "name": "جهان مارکت",
        "url": baseUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${baseUrl}/images/logo.png`, // فایل لوگو
        },
        "sameAs": [
          "https://instagram.com/jahanmarket",
          "https://t.me/jahanmarket"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        "url": baseUrl,
        "name": "جهان مارکت",
        "publisher": {
          "@id": `${baseUrl}/#organization`
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${baseUrl}/categories?search={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };
}
