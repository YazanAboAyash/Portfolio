/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe, X } from "lucide-react";
import { LOCALE_NAMES } from "@/data/configs/i18n";
import { isSupportedLocale } from "@/i18n/routing";

/** Delay before showing the toast after page is ready (ms) */
const TOAST_DELAY = 3000;

/** How long the toast stays before it dismisses itself (ms) */
const TOAST_DURATION = 4000;

/** Set once the check has run, so the notice appears only once. */
const DONE_KEY = "locale-detection-done";

/**
 * Tells first-time visitors whose browser language the site doesn't have which
 * language they are getting. It never changes the language: the URL decides
 * that, and proxy.ts sends new visitors to the right one.
 */
const LocaleAutoDetect = () => {
  const t = useTranslations("localeDetect");
  const locale = useLocale();
  const [browserLang, setBrowserLang] = useState<string | null>(null);
  const [exiting, setExiting] = useState(false);
  const showToast = browserLang !== null;

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => setBrowserLang(null), 400);
  }, []);

  useEffect(() => {
    if (localStorage.getItem(DONE_KEY) === "true") return;

    const detected = navigator.language?.split("-")[0]?.toLowerCase();
    if (!detected) return;
    if (isSupportedLocale(detected)) {
      localStorage.setItem(DONE_KEY, "true");
      return;
    }

    const timer = setTimeout(() => {
      setBrowserLang(detected);
      localStorage.setItem(DONE_KEY, "true");
    }, TOAST_DELAY);

    // Hide toast if another tab already dismissed it
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DONE_KEY && e.newValue === "true") clearTimeout(timer);
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Auto-dismiss + cross-tab dismiss
  useEffect(() => {
    if (!showToast || exiting) return;
    const autoDismiss = setTimeout(() => dismiss(), TOAST_DURATION);

    // Dismiss in this tab when another tab sets the flag
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DONE_KEY && e.newValue === "true") {
        dismiss();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      clearTimeout(autoDismiss);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [showToast, exiting, dismiss]);

  if (!showToast) return null;

  const langName = isSupportedLocale(locale) ? LOCALE_NAMES[locale] : locale;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        fixed top-14 left-2 right-2 z-50
        sm:top-16 sm:left-auto sm:right-6 sm:max-w-sm
        transition-all duration-500 ease-out
        ${exiting ? "-translate-y-2 opacity-0 scale-95" : "translate-y-0 opacity-100 scale-100"}
      `}
    >
      <div className="relative overflow-hidden rounded-lg border border-sky-500/30 bg-background/95 backdrop-blur-md shadow-xl">
        <button
          onClick={dismiss}
          className="absolute top-2 right-2 p-1.5 sm:p-1 rounded-full text-muted-foreground/50 hover:text-foreground hover:bg-muted/50 transition-colors"
          aria-label={t("dismiss")}
        >
          <X className="h-4 w-4 sm:h-3 sm:w-3" />
        </button>

        <div className="px-3 py-2.5 sm:px-4 sm:py-3 flex items-start gap-2.5 sm:gap-3">
          {/* Icon */}
          <div className="shrink-0 mt-0.5 flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-sky-500/10 text-sky-500">
            <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-0.5 sm:space-y-1">
            <p className="text-[11px] sm:text-xs font-semibold text-foreground">
              {t("title")}
            </p>

            <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-relaxed">
              {t("browser")}:{" "}
              <span className="font-medium text-foreground">
                {browserLang.toUpperCase()}
              </span>{" "}
              ({t("notSupported")}) — {t("using")}{" "}
              <span className="font-medium text-foreground">{langName}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocaleAutoDetect;
