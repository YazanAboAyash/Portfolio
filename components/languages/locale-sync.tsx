/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { splitLocale } from "@/i18n/routing";

/**
 * Re-renders the site when the URL's language and the shown one differ.
 *
 * `/about` and `/en/about` are the same route, so the router keeps what it has
 * already rendered when only the prefix changes: after a language switch, and
 * on Back or Forward across one. A refresh fetches everything, layout
 * included, in the URL's language without unmounting the open chat.
 *
 * It takes a second refresh once the new language is on screen. The first one
 * makes the router prefetch the links it still sees, which are in the old
 * language, and the new links would reuse that: `/projects` opened with the
 * title of `/en/projects`.
 */
const LocaleSync = () => {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const settledLocale = useRef(locale);

  useEffect(() => {
    const { locale: urlLocale, path } = splitLocale(pathname);
    // The admin has no prefix and follows the cookie
    const isAdmin = path === "/admin" || path.startsWith("/admin/");

    if (!isAdmin && urlLocale !== locale) {
      router.refresh();
    } else if (settledLocale.current !== locale) {
      settledLocale.current = locale;
      router.refresh();
    }
  }, [pathname, locale, router]);

  return null;
};

export default LocaleSync;
