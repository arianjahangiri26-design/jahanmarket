// src/app/(main)/about-us/page.jsx

import React from "react";
     
  import AboutUsView from "@/components/static-pages/contact/AboutUsView";
 import { getOrganizationSchema } from "@/lib/seo/static-page/schema/static-schemas";
import { buildStaticMetadata } from "@/lib/seo/static-page/static-seo";
import CategoryJsonLd from "@/lib/seo/categories/category-ld/CategoryJsonLd";
 
// ۱. تولید متادیتای اختصاصی صفحه درباره ما
export const metadata = buildStaticMetadata({
  title: "درباره ما",
  description: "داستان جهان مارکت، ارزش‌ها، مأموریت و تضمین اصالت و سلامت کالاها در بزرگترین فروشگاه اینترنتی معتبر.",
  path: "/about-us",
});

// ۲. سرور کامپوننت با تزریق اسکیمای Organization برای تثبیت هویت در گوگل
export default function AboutUsPage() {
  const schema = getOrganizationSchema();

  return (
    <>
      <CategoryJsonLd schema={schema} />
      <AboutUsView />
    </>
  );
}
