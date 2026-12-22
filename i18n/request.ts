/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import type { LocaleModule } from "@/types/configs/i18n";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_HEADER,
} from "@/data/configs/i18n";
import { isSupportedLocale } from "@/i18n/routing";

export default getRequestConfig(async () => {
  // proxy.ts always sets the header, from the URL. The cookie only decides on
  // paths the proxy skips, such as a 404 for a missing file.
  const headerLocale = (await headers()).get(LOCALE_HEADER);
  const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale =
    [headerLocale, cookieLocale].find(isSupportedLocale) ?? DEFAULT_LOCALE;

  const localeModule = (await import(
    `../messages/${locale}.json`
  )) as LocaleModule;

  return {
    locale,
    messages: localeModule.default,
  };
});
