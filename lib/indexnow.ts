/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { INDEXNOW_ENDPOINT, INDEXNOW_KEY } from "@/data/configs/indexnow";
import { BASE_CONFIG } from "@/data/configs/seo";

/**
 * Asks search engines to crawl URLs that were added, changed or removed. Only
 * the live site does this, never a preview or a local run. A failure is logged
 * and otherwise ignored: the sitemap still leads crawlers to the change.
 */
export async function submitToIndexNow(urls: string[]): Promise<void> {
  if (process.env.VERCEL_ENV !== "production" || urls.length === 0) return;

  try {
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(BASE_CONFIG.siteUrl).host,
        key: INDEXNOW_KEY,
        keyLocation: `${BASE_CONFIG.siteUrl}/${INDEXNOW_KEY}.txt`,
        urlList: urls,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(`[indexnow] rejected with status ${response.status}`);
    }
  } catch (error) {
    console.error("[indexnow] request failed:", error);
  }
}
