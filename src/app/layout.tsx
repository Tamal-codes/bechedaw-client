import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import MotionProvider from "@/components/providers/MotionProvider";
import WishlistProvider from "@/components/providers/WishlistProvider";
import "./globals.css";
import AssistantWidget from "@/components/chat/AssistantWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw — Community Buy & Sell Marketplace",
    template: "%s · Bechedaw",
  },
  description:
    "Buy and sell quality pre-owned goods in your community. Verified sellers, moderated listings, secure payments and honest reviews — all in one trusted marketplace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-ink">
        <MotionProvider>
          <WishlistProvider>
            {children}
            <Toaster
              position="top-right"
              richColors
              closeButton
              toastOptions={{ className: "font-sans" }}
            />
          </WishlistProvider>
        </MotionProvider>
        <AssistantWidget />
      </body>
    </html>
  );
}
