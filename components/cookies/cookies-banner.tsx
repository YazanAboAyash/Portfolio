/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Cookie } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCookieConsent, useConsentActions } from "@/hooks/use-cookie-consent";

export function CookiesBanner() {
  const [delayElapsed, setDelayElapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const t = useTranslations("CookieBanner");

  const consent = useCookieConsent();
  const { accept, decline } = useConsentActions();

  // Show after a short delay for better UX. Decisions made in another tab —
  // including a withdrawal from the privacy page — flow in through the shared
  // consent store, so every open tab reacts without a reload.
  useEffect(() => {
    const timer = setTimeout(() => setDelayElapsed(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // A withdrawal resets the banner so the visitor can make a fresh choice.
  // Adjusted during render rather than in an effect: this is a reaction to the
  // consent value changing, not a synchronisation with an external system.
  const [lastConsent, setLastConsent] = useState(consent);
  if (lastConsent !== consent) {
    setLastConsent(consent);
    if (consent === null) setDismissed(false);
  }

  const handleClose = () => {
    // Closing without choosing records nothing: analytics stay off and we ask
    // again on the next visit. Silence is never treated as consent.
    setDismissed(true);
  };

  if (consent !== null || !delayElapsed || dismissed) return null;

  return (
    <div
      className={cn(
        "fixed left-4 right-4 md:left-6 md:right-6 z-10",
        // Phones: full width, so it sits above Reem's 44px launcher (bottom-left,
        // same safe-area offset) instead of under it. From sm it is a corner
        // card on the right and clears the launcher.
        "bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] sm:bottom-4",
        "animate-in slide-in-from-bottom-5 duration-500",
        // Kept to a narrow corner card: the section titles are centred, and a
        // wider banner sat on top of them until the visitor chose.
        "sm:max-w-sm ml-auto",
      )}
    >
      <Card className="border-2 shadow-lg">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 left-2 h-11 w-11"
          onClick={handleClose}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">{t("close")}</span>
        </Button>

        <Cookie className="absolute top-2 right-2 h-6 w-6 text-amber-600 dark:text-amber-400 pr-1" />

        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <div className="flex-1 space-y-3">
              <div>
                <CardTitle className="text-sm font-semibold text-gray-900 dark:text-white">
                  {t("title")}
                </CardTitle>
                <CardDescription className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                  {t("description")}{" "}
                  <Link
                    href="/privacy"
                    className="text-primary hover:underline"
                    onClick={handleClose}
                    aria-label={t("learnMoreAriaLabel")}
                  >
                    {t("learnMore")}
                  </Link>
                </CardDescription>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                  <Button onClick={accept} size="sm" className="flex-1 text-xs">
                    {t("acceptAll")}
                  </Button>
                  <Button
                    onClick={decline}
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                  >
                    {t("essentialOnly")}
                  </Button>
                </div>
                <Button
                  onClick={decline}
                  variant="ghost"
                  size="sm"
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {t("declineAnalytics")}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
