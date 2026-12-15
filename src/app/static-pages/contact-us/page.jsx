// src/app/(main)/contact-us/page.jsx

import React from "react";
 
   
 import ContactUsView from "@/components/static-pages/contact-us/ContactUsView";
 import { buildStaticMetadata } from "@/lib/seo/static-page/static-seo";
import CategoryJsonLd from "@/lib/seo/categories/category-ld/CategoryJsonLd";

// ۱. تولید متادیتای اختصاصی صفحه ارتباط با ما
export const metadata = buildStaticMetadata({
  title: "تماس با ما",
  description: "ارتباط مستقیم با واحد پشتیبانی، آدرس دفاتر و شماره تماس فروشگاه اینترنتی جهان مارکت.",
  path: "/contact-us",
});

// ۲. اسکیمای ContactPage برای موتورهای جستجو
const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "تماس با ما | جهان مارکت",
  url: "https://jahanmarket.com/contact-us",
  mainEntity: {
    "@type": "Organization",
    name: "جهان مارکت",
    telephone: "+98-21-12345678",
    email: "support@jahanmarket.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "خیابان ولیعصر، نرسیده به میدان ونک",
      addressLocality: "تهران",
      addressRegion: "تهران",
      addressCountry: "IR",
    },
  },
};

export default function ContactUsPage() {
  return (
    <>
      <CategoryJsonLd schema={contactSchema} />
      <ContactUsView />
    </>
  );
}
