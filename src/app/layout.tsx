import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { CookieNotice } from "@/components/CookieNotice";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ai-text-rewriter.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AI Text Rewriter — Rewrite Any Text Instantly Using AI",
    template: "%s | AI Text Rewriter",
  },
  description:
    "Rewrite any text instantly using AI. Free online paraphrasing tool to rephrase sentences, fix grammar, rewrite essays, and polish articles with no login required.",
  keywords: [
    "AI text rewriter",
    "rewrite text",
    "paraphrase text",
    "rephrase sentences",
    "fix grammar",
    "rewrite essays",
    "rewrite articles",
    "free AI paraphraser",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "AI Text Rewriter — Rewrite Any Text Instantly Using AI",
    description:
      "Paste your text, pick a tone, and get an instant, natural AI rewrite. No sign-up required.",
    type: "website",
    url: siteUrl,
    siteName: "AI Text Rewriter",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Text Rewriter — Rewrite Any Text Instantly",
    description:
      "Fast, simple AI tool to rewrite text, fix grammar, and paraphrase essays with zero login.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
  const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
  const gaMeasurementId = /^(G|AW|GT)-[A-Z0-9]+$/i.test(rawGaId)
    ? rawGaId
    : "";

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        {gaMeasurementId && (
          <>
            <Script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
              `}
            </Script>
          </>
        )}
        {children}
        <CookieNotice />
      </body>
    </html>
  );
}
