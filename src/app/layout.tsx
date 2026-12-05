import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PublicChromeWrapper } from "@/components/PublicChromeWrapper";

const notoSansBn = Noto_Sans_Bengali({
  variable: "--font-bn-sans",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSerifBn = Noto_Serif_Bengali({
  variable: "--font-bn-serif",
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-en-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-en-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "বৌদ্ধ ছায়াঙ্গন | Bouddha Chayangon — ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন",
  description:
    "চট্টগ্রামের বৌদ্ধ ধর্মীয়, সামাজিক ও সাংস্কৃতিক সংগঠন ‘বৌদ্ধ ছায়াঙ্গন’-এর অফিসিয়াল পোর্টাল — পোস্ট, ভ্লগ থিয়েটার, অনুষ্ঠান ও সদস্য আবেদন।",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${notoSansBn.variable} ${notoSerifBn.variable} ${cormorant.variable} ${jakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').content=s;}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <PublicChromeWrapper>
            <Suspense
              fallback={
                <header className="h-20 border-b border-[var(--border)] bg-[var(--surface)]" />
              }
            >
              <Navbar />
            </Suspense>
          </PublicChromeWrapper>
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <PublicChromeWrapper>
            <Suspense
              fallback={
                <footer className="h-40 border-t border-[var(--border)] bg-[var(--surface-muted)]" />
              }
            >
              <Footer />
            </Suspense>
          </PublicChromeWrapper>
        </Suspense>
      </body>
    </html>
  );
}
