/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale } from "next-intl";
import { useReducedMotion } from "framer-motion";
import {
  HIGHLIGHT_DURATION_MS,
  HIGHLIGHT_WAIT_MS,
  HIGHLIGHTABLE_PROJECTS,
  SECTION_SCROLL_OFFSET,
} from "@/data/configs/site-actions";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from "@/data/configs/i18n";
import { isSupportedLocale, localizedPath, splitLocale } from "@/i18n/routing";
import { projectAnchorId } from "@/lib/site-actions";
import type { SupportedLocale } from "@/types/configs/i18n";
import type { SiteAction } from "@/types/configs/site-actions";

const isAdminPath = (path: string) =>
  path === "/admin" || path.startsWith("/admin/");

/**
 * Moves around the site and changes its settings. Shared by the search palette
 * and Reem, who runs these when the chat route acknowledges a site action.
 */
export function useSiteActions() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const { setTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  // The site path of a navigation that has not arrived yet
  const pendingPath = useRef<string | null>(null);

  useEffect(() => {
    pendingPath.current = null;
  }, [pathname]);

  return useMemo(() => {
    // Read from the address bar when an action runs, not from the last render:
    // Reem can switch the language and navigate in one turn.
    const current = () => {
      const url = splitLocale(window.location.pathname);
      return isAdminPath(url.path) && isSupportedLocale(locale)
        ? { locale, path: url.path }
        : url;
    };

    const push = (path: string, target = current().locale) => {
      pendingPath.current = path;
      router.push(localizedPath(path, target));
    };

    const scrollToElement = (target: HTMLElement) => {
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - SECTION_SCROLL_OFFSET,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    const goToPage = (href: string) => {
      if (current().path !== href) push(href);
    };

    const goToSection = (id: string) => {
      if (current().path !== "/") {
        push(`/#${id}`);
        return;
      }
      const target = document.getElementById(id);
      if (target) scrollToElement(target);
    };

    const switchLocale = (next: SupportedLocale) => {
      // Through a function, to avoid the direct mutation warning
      const setCookie = (value: string) => {
        document.cookie = value;
      };
      setCookie(
        `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`,
      );

      const { path } = current();
      if (isAdminPath(path)) {
        // No language in the URL there, so nothing else would re-render it
        router.refresh();
      } else if (pendingPath.current) {
        // Replacing the URL would drop the navigation that is under way
        push(pendingPath.current, next);
      } else {
        // LocaleSync re-renders the page in the URL's language. Not a
        // navigation, so the scroll position and the open chat stay.
        const { search, hash } = window.location;
        window.history.replaceState(
          null,
          "",
          localizedPath(path, next) + search + hash,
        );
      }
    };

    // The card only exists on /projects, so after navigating there it is
    // polled for until the page has rendered it.
    const highlightProject = (title: string) => {
      const project = HIGHLIGHTABLE_PROJECTS.find((p) => p.title === title);
      if (!project) return;

      const anchorId = projectAnchorId(project);
      if (current().path !== "/projects") push("/projects");

      const deadline = performance.now() + HIGHLIGHT_WAIT_MS;
      const highlight = () => {
        const card = document.getElementById(anchorId);
        if (!card) {
          if (performance.now() < deadline) requestAnimationFrame(highlight);
          return;
        }
        scrollToElement(card);
        card.setAttribute("data-highlighted", "");
        window.setTimeout(
          () => card.removeAttribute("data-highlighted"),
          HIGHLIGHT_DURATION_MS,
        );
      };
      requestAnimationFrame(highlight);
    };

    const run = (action: SiteAction) => {
      switch (action.name) {
        case "navigate":
          goToPage(action.input.href);
          break;
        case "scroll_to_section":
          goToSection(action.input.section);
          break;
        case "set_theme":
          setTheme(action.input.theme);
          break;
        case "set_language":
          switchLocale(action.input.locale);
          break;
        case "highlight_project":
          highlightProject(action.input.title);
          break;
      }
    };

    return { goToPage, goToSection, switchLocale, setTheme, run };
  }, [router, locale, setTheme, reduceMotion]);
}
