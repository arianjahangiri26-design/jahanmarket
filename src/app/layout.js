import { iranSans } from "@/lib/fonts";
import "@/app/globals.css";
import { HeroProviders } from "@/components/providers/heroProviders";
import { CartProvider } from "@/context/cart/CartContext";
import { SessionProviderWrapper } from "@/components/providers/auth/sesstionProvider";
import BotanicalBackground from "@/components/layout/background-image-site/BotanicalBackground";
  
export const dynamic = "force-dynamic";

export const metadata = {
  title: "جهان مارکت",
  description: "خرید آنلاین با اطمینان و اعتماد",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" className={iranSans.variable}>
      <body className=" ">
        <SessionProviderWrapper>
          <CartProvider>
            <HeroProviders>
              {/* Animated persistent background */}
              <BotanicalBackground />

              {/* Main content */}
              <div className="relative z-0 min-h-screen flex flex-col">
                {children}
              </div>
            </HeroProviders>
          </CartProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
