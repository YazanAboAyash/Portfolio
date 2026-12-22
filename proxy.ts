/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  BROWSER_LANG_COOKIE,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_HEADER,
} from "@/data/configs/i18n";
import { isSupportedLocale, localizedPath, splitLocale } from "@/i18n/routing";
import { contentSecurityPolicy } from "@/lib/csp";
import type { SupportedLocale } from "@/types/configs/i18n";

/** Locale prefixes the site never had; they keep redirecting to the plain URL. */
const LEGACY_LOCALE_PREFIX = /^\/(?:it|pt|ru|ja|ko|zh)(\/.*)?$/;

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: LOCALE_COOKIE_MAX_AGE,
  sameSite: "lax",
} as const;

/**
 * The first supported language in Accept-Language, and the browser's language
 * for UI hints. Crawlers and privacy browsers send no header and get German.
 */
function detectLanguage(acceptLanguage: string | null): {
  locale: SupportedLocale;
  browserLang: string;
} {
  if (!acceptLanguage) return { locale: DEFAULT_LOCALE, browserLang: "unknown" };

  const languages = acceptLanguage
    .split(",")
    .map((lang) => {
      const [code = "", quality] = lang.trim().toLowerCase().split(";");
      const q = quality?.split("=")[1];
      return { code: code.split("-")[0] ?? "", quality: q ? parseFloat(q) : 1 };
    })
    .filter(({ code }) => code)
    .sort((a, b) => b.quality - a.quality);

  for (const { code } of languages) {
    if (isSupportedLocale(code)) return { locale: code, browserLang: code };
  }
  return {
    locale: DEFAULT_LOCALE,
    browserLang: languages[0]?.code ?? "unknown",
  };
}

/**
 * Redirects within the site. Only the pathname of a clone is set, so the
 * scheme and host can never change.
 */
function redirectTo(request: NextRequest, pathname: string, status: number) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, { status });
}

/**
 * Whether this is someone opening a page, as opposed to the router fetching
 * one. Client navigations already carry the right prefix, and redirecting them
 * would mix two languages when another tab has changed the cookie.
 */
function isPageLoad(request: NextRequest) {
  return (
    (request.method === "GET" || request.method === "HEAD") &&
    request.headers.get("sec-fetch-dest") !== "empty"
  );
}

const isUnder = (path: string, root: string) =>
  path === root || path.startsWith(`${root}/`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // German has no prefix. The cookie makes the choice stick; otherwise the
  // plain URL would send an English browser on to /en. The trailing slash
  // matters: a bare prefix match lets /dehttps:/evil.com strip down to an
  // absolute URL.
  if (isUnder(pathname, "/de")) {
    const response = redirectTo(
      request,
      pathname.slice("/de".length) || "/",
      301,
    );
    response.cookies.set(LOCALE_COOKIE, "de", COOKIE_OPTIONS);
    return response;
  }

  const legacy = pathname.match(LEGACY_LOCALE_PREFIX);
  if (legacy) return redirectTo(request, legacy[1] ?? "/", 301);

  const { locale: urlLocale, path } = splitLocale(pathname);
  const isPrefixed = path !== pathname;
  const isAdmin = isUnder(path, "/admin");

  // The admin exists once, without a prefix
  if (isPrefixed && isAdmin) return redirectTo(request, path, 307);

  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const detected = detectLanguage(request.headers.get("accept-language"));
  const hasChoice = isSupportedLocale(cookieLocale);
  const preferred = hasChoice ? cookieLocale : detected.locale;

  // Remember a first-time visitor's language. A link in another language does
  // not change it; only the visitor does (see useSiteActions).
  const remember = (response: NextResponse) => {
    if (!hasChoice) {
      response.cookies.set(LOCALE_COOKIE, preferred, COOKIE_OPTIONS);
      response.cookies.set(
        BROWSER_LANG_COOKIE,
        detected.browserLang,
        COOKIE_OPTIONS,
      );
    }
    return response;
  };

  if (
    !isPrefixed &&
    !isAdmin &&
    preferred !== DEFAULT_LOCALE &&
    isPageLoad(request)
  ) {
    return remember(
      redirectTo(request, localizedPath(pathname, preferred), 307),
    );
  }

  // A fresh nonce per page view. Next reads it from the request's CSP header
  // and puts it on its own scripts; the layout reads `x-nonce` for next-themes.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  // Always overwritten, so a client cannot choose it
  headers.set(LOCALE_HEADER, isAdmin ? preferred : urlLocale);

  // API and internal routes have no language versions, so /en/api/... is a 404
  const isPage = !isUnder(path, "/api") && !path.startsWith("/_");
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = path;

  const response = remember(
    isPrefixed && isPage
      ? NextResponse.rewrite(rewriteUrl, { request: { headers } })
      : NextResponse.next({ request: { headers } }),
  );
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - _vercel (Analytics and Speed Insights endpoints)
     * - favicon.ico (favicon file)
     * - robots.txt, sitemap.xml (now generated dynamically)
     * - .well-known (for verification files)
     * - any path with a file extension (public/ static assets — video, images,
     *   fonts, etc.) so Vercel's CDN serves them directly and honors Range
     *   requests; letting the proxy touch them breaks video seeking/autoplay
     */
    "/((?!api|_next/static|_next/image|_vercel|favicon.ico|robots.txt|sitemap.xml|.well-known|.*\\..*).*)",
  ],
};
