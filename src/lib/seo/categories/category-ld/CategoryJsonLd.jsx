// src/components/seo/CategoryJsonLd.jsx

/**
 * Safely stringifies JSON-LD payload to prevent XSS injection attacks.
 * Replaces critical characters with their corresponding unicode escapes.
 *
 * @param {object|array} jsonLd
 * @returns {string}
 */
function serializeJsonLd(jsonLd) {
  return JSON.stringify(jsonLd)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/**
 * Renders structured JSON-LD data for category listing pages.
 * Typically renders CollectionPage and BreadcrumbList schemas.
 *
 * @param {{ schema: object|array }} props
 */
export default function CategoryJsonLd({ schema }) {
  if (!schema) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(schema),
      }}
    />
  );
}
