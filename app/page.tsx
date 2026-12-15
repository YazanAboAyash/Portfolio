/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { HomeContent } from "@/components/hero";
import { generateHomeSEO } from "@/lib/configs/seo";
import { getLatestPost } from "@/lib/hubs/blogs";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return generateHomeSEO(locale);
}

export default async function Home() {
  // A DB outage costs the hero its latest post, not the whole page
  const latestPost = await getLatestPost().catch((error: unknown) => {
    console.error("Failed to load latest post:", error);
    return null;
  });

  return <HomeContent latestPost={latestPost} />;
}
