/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { MetadataRoute } from "next";
import { SUPPORTED_LOCALES } from "@/data/configs/i18n";
import { blogPostUrl, localizedUrl } from "@/lib/configs/seo";
import { getBlogs } from "@/lib/hubs/blogs";

type Entry = Pick<
  MetadataRoute.Sitemap[number],
  "changeFrequency" | "priority"
> & { path: string };

/** Listed once per language. Their hreflang links are in each page's HTML. */
const TRANSLATED_PAGES: Entry[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/projects", changeFrequency: "monthly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/feedback", changeFrequency: "weekly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/impressum", changeFrequency: "yearly", priority: 0.3 },
];

const ENGLISH_PAGES: Entry[] = [
  { path: "/about-portfolio", changeFrequency: "monthly", priority: 0.7 },
  { path: "/mcp", changeFrequency: "monthly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    ...TRANSLATED_PAGES.flatMap(({ path, ...entry }) =>
      SUPPORTED_LOCALES.map((locale) => ({
        url: localizedUrl(path, locale),
        ...entry,
      })),
    ),
    ...ENGLISH_PAGES.map(({ path, ...entry }) => ({
      url: localizedUrl(path, "en"),
      ...entry,
    })),
  ];

  try {
    // Fetch all published blogs for dynamic routes
    const blogsResponse = await getBlogs({
      published: true,
      limit: 1000, // Get all blogs
      sortBy: "updatedAt",
      sortOrder: "desc",
    });

    // Each post once, in the language it is written in
    const blogRoutes: MetadataRoute.Sitemap = blogsResponse.blogs.map(
      (blog) => ({
        url: blogPostUrl(blog.slug, blog.language),
        lastModified: new Date(blog.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }),
    );

    // Combine static and dynamic routes
    return [...staticRoutes, ...blogRoutes];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // Return static routes if blog fetching fails
    return staticRoutes;
  }
}

export const revalidate = 3600; // Revalidate every hour
