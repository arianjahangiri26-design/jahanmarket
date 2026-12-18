// src/app/(main)/layout.js
import Header from "@/components/layout/header/header";
import Footer from "@/components/layout/footer/Footer";
import "@/app/globals.css";
import { SessionProviderWrapper } from "@/components/providers/auth/sesstionProvider";
import { seoConfig } from "@/lib/seo/seo-config";
import BotanicalBackground from "@/components/layout/background-image-site/BotanicalBackground";

// اطمینان از وجود پروتکل برای جلوگیری از خطای ERR_INVALID_URL
const rawSiteUrl = seoConfig?.siteUrl || "http://localhost:3000";
const formattedSiteUrl = rawSiteUrl.startsWith("http://") || rawSiteUrl.startsWith("https://")
  ? rawSiteUrl
  : `https://${rawSiteUrl}`;

export const metadata = {
  metadataBase: new URL(formattedSiteUrl), // آدرس معتبر و دارای پروتکل
  title: {
    default: seoConfig?.defaultTitle || "سنترا",
    template: `%s | ${seoConfig?.siteName || "سنترا"}`,
  },
  description: seoConfig?.defaultDescription || "",
  openGraph: {
    siteName: seoConfig?.siteName || "سنترا",
    locale: "fa_IR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: seoConfig?.twitterUsername || "",
  },
};

export default function RootLayout({ children }) {
  return (
    <SessionProviderWrapper>
      {/* اعمال تم مناسب روی بدنه اصلی بخش main */}
            {/* Animated persistent background */}
              <BotanicalBackground />
      <div
        dir="rtl"
        className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0A2540] antialiased selection:bg-[#0B3C5D]/10 selection:text-[#0B3C5D]"
      >
        {/* هدر سایت */}
        <Header className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/80 backdrop-blur-md" />

        {/* بخش محتوای اصلی صفحات */}
        <main className="flex-grow">{children}</main>

        {/* فوتر سایت */}
        <Footer className="border-t border-[#E2E8F0] bg-white" />
      </div>
    </SessionProviderWrapper>
  );
}
