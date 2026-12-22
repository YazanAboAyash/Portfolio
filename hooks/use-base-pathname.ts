/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { usePathname } from "next/navigation";
import { splitLocale } from "@/i18n/routing";

/** The current path without its language prefix, e.g. `/about` on `/en/about`. */
export function useBasePathname(): string {
  return splitLocale(usePathname()).path;
}
