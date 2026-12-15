// src/app/(main)/about-us/page.jsx

import React from "react";
import AboutUsView from "@/components/main/about-us/AboutUsView";
import CategoryJsonLd from "@/components/seo/CategoryJsonLd";
import { buildStaticMetadata } from "@/lib/seo/static-seo";
import { getOrganizationSchema } from "@/lib/seo/static-schemas";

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
