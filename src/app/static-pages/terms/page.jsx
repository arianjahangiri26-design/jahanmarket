 
  
import TermsView from "@/components/static-pages/terms/TermsView";
import { buildStaticMetadata } from "@/lib/seo/static-page/static-seo";
 
// Use static metadata because every visitor sees the same policy page.
export const metadata = buildStaticMetadata({
  title: "قوانین و مقررات",
  description:
    "قوانین خرید از جهان مارکت و راهنمای ثبت سفارش، پرداخت، ارسال، لغو سفارش، مرجوعی کالا و ارتباط با پشتیبانی.",
  path: "/terms",
});

export default function TermsPage() {
  return <TermsView />;
}
