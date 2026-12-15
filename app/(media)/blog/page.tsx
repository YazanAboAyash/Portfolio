/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { BlogPageClient } from "@/components/blog";
import { generateMediaSectionSEO } from "@/lib/configs/seo";
import { getBlogs, getPublishedBlogLanguages } from "@/lib/hubs/blogs";
import type { BlogLanguage } from "@/types/hubs/blogs";

export const revalidate = 60;

export default async function BlogsPage() {
  let blogs: Awaited<ReturnType<typeof getBlogs>>["blogs"] = [];
  let languages: BlogLanguage[] = [];

  try {
    const [result, published] = await Promise.all([
      getBlogs({ published: true }),
      getPublishedBlogLanguages(),
    ]);
    blogs = result.blogs;
    languages = published;
  } catch (error) {
    console.error("Failed to load blogs:", error);
  }

  return <BlogPageClient initialBlogs={blogs} languages={languages} />;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return generateMediaSectionSEO("blog", locale);
}
