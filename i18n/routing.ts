/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/data/configs/i18n";
import type { SupportedLocale } from "@/types/configs/i18n";

/**
 * The language is part of the URL: German has the plain paths, every other
 * locale a prefix (`/about`, `/en/about`). There is no `[locale]` route
 * segment; `proxy.ts` strips the prefix with a rewrite.
 */
export const routing = defineRouting({
  locales: SUPPORTED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "as-needed",
  // proxy.ts and useSiteActions write the cookie themselves
  localeCookie: false,
});

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly unknown[]).includes(value);
}

/**
 * Splits a URL path into its language and the path without the prefix. A rest
 * starting with `//` is not treated as prefixed, so stripping can never yield
 * a protocol-relative URL.
 */
export function splitLocale(pathname: string): {
  locale: SupportedLocale;
  path: string;
} {
  const segment = pathname.split("/")[1];
  const rest = pathname.slice(1 + (segment?.length ?? 0));

  if (
    segment !== DEFAULT_LOCALE &&
    isSupportedLocale(segment) &&
    !rest.startsWith("//")
  ) {
    return { locale: segment, path: rest || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** The URL of an unprefixed site path (`/about`, `/#cert`) in a language. */
export function localizedPath(path: string, locale: SupportedLocale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return /^\/($|[?#])/.test(path)
    ? `/${locale}${path.slice(1)}`
    : `/${locale}${path}`;
}
