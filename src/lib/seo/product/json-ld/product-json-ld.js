import {
  createProductJsonLd,
  serializeJsonLd,
} from "@/lib/product-json-ld";

export default function ProductJsonLd({ product }) {
  const schema = createProductJsonLd(product);
  if (!schema) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}
