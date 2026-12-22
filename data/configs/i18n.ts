/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

/** Locales the site is translated into; each needs a `messages/<locale>.json`. */
export const SUPPORTED_LOCALES = ["en", "de", "es", "fr", "sv"] as const;

/** Owns the URLs without a language prefix; also the fallback language. */
export const DEFAULT_LOCALE = "de";

/** The visitor's chosen language; decides only on URLs without a prefix. */
export const LOCALE_COOKIE = "PORTFOLIOVERSIONLATEST_LOCALE";

/** The browser's language as first seen, for the "not supported" notice. */
export const BROWSER_LANG_COOKIE = "PORTFOLIOVERSIONLATEST_BROWSER_LANG";

export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Request header that carries the page's language from proxy.ts to the render. */
export const LOCALE_HEADER = "x-locale";

/** Each language's own name for itself, as the language menu and search list it. */
export const LOCALE_NAMES: Record<(typeof SUPPORTED_LOCALES)[number], string> = {
  en: "English",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
  sv: "Svenska",
};
