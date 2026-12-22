/** All Rights Reserved - No part of this website or any of its contents may be reproduced, copied, modified or adapted,
 * without the prior written consent of the author, unless otherwise indicated for stand-alone materials.
 * @Leva_Palestina
 * @Free_Palestine
 */
/**
 * @file /app/layout.tsx
 * @created 2024-12-31 23:00:00
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 *
 * @see @link https://coldbydefault.com for the live website.
 */

import "./globals.css";
import React from "react";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Navbar } from "@/components/nav";
import { Footer } from "@/components/footer";
import { CookiesBanner, ConsentedAnalytics } from "@/components/cookies";
import { LocaleAutoDetect, LocaleSync } from "@/components/languages";
import { ChatBot } from "@/components/chatbot";
import { NoSSR } from "@/components/NoSSR";
import {
  getConfigByLocale,
  seoConfigEN,
  generateStructuredData,
} from "@/lib/configs/seo";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import { Urbanist } from "next/font/google";
import Link from "next/link";
import { MotionProvider } from "@/components/visuals/MotionProvider";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  display: "swap",
  fallback: ["system-ui", "arial"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(seoConfigEN.siteUrl),
  title: {
    default: seoConfigEN.title,
    template: `%s | ${seoConfigEN.siteName}`,
  },
  description: seoConfigEN.description,
  keywords: seoConfigEN.keywords,
  authors: [{ name: seoConfigEN.author }],
  creator: seoConfigEN.author,
  publisher: seoConfigEN.author,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const messages = await getMessages();
  const locale = await getLocale();
  const tNav = await getTranslations("Navigation");
  // Set per request by proxy.ts; the CSP blocks next-themes' script without it
  const nonce = (await headers()).get("x-nonce") ?? "";
  const seoConfig = getConfigByLocale(locale);
  const structuredData = generateStructuredData(seoConfig);
  return (
    // next-themes sets the theme class and color-scheme on <html> before
    // hydration, so its attributes legitimately differ from the server render.
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="author" content={seoConfig.author} />
        <meta name="keywords" content={seoConfig.keywords.join(", ")} />

        {/* Disable browser auto-translation */}
        <meta name="google" content="notranslate" />

        {/* Security Headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta
          httpEquiv="Referrer-Policy"
          content="strict-origin-when-cross-origin"
        />
        <meta
          httpEquiv="Permissions-Policy"
          content="camera=(), microphone=(), geolocation=()"
        />

        {/* Favicon and App Icons */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon.ico" />

        {/* DNS prefetch for dynamically loaded resources. No hint for the
            analytics host: it must not be contacted before consent. */}
        <link rel="dns-prefetch" href="https://api.github.com" />
        <link rel="dns-prefetch" href="https://avatars.githubusercontent.com" />

        {/*
          Structured Data - JSON-LD for SEO rich snippets.
          Passed as JSX children (not dangerouslySetInnerHTML): both payloads
          are built entirely from static config, never user input, but
          dangerouslySetInnerHTML is still what CodeQL's XSS queries key on,
          and raw HTML injection is genuinely riskier here too — a literal
          "</script>" inside dangerouslySetInnerHTML's __html would prematurely
          close the tag during SSR since it bypasses escaping. Children are
          HTML-escaped by React during serialization, so neither risk applies.
        */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </head>
      {/*
        Browser extensions (e.g. ColorZilla's cz-shortcut-listen) write
        attributes onto <body> before hydration. This only silences attribute
        mismatches on <body> itself; its children are still checked.
      */}
      <body
        className={`${urbanist.variable} flex flex-col min-h-screen`}
        suppressHydrationWarning
      >
        {/* Skip to main content for accessibility */}
        <Link
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-md z-9999 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {tNav("skipToContent")}
        </Link>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            nonce={nonce}
          >
            <MotionProvider>
              <Navbar />
              <main className="flex-1" id="main-content">
                {children}
              </main>
              <Footer />
              <CookiesBanner />
              <LocaleAutoDetect />
              {/* No nonce means the proxy skipped this URL (a 404 with a file
                  extension). It is not in the URL's language, and a refresh
                  would not change that, so it must not be tried. */}
              {nonce && <LocaleSync />}
              <NoSSR>
                <ChatBot />
              </NoSSR>
            </MotionProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <ConsentedAnalytics />
      </body>
    </html>
  );
}
