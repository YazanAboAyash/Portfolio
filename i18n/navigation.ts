/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";

/** `next/link` that adds the current language's prefix to site paths. */
export const { Link } = createNavigation(routing);
