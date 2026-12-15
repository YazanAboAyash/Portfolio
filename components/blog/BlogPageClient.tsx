/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BlogsList, LanguageFilter } from "@/components/blog";
import { LoadingSkeleton, SectionHeading } from "@/components/visuals";
import type { Blog, BlogLanguage } from "@/types/hubs/blogs";

interface BlogApiResponse {
  blogs: Blog[];
}

interface BlogPageClientProps {
  initialBlogs: Blog[];
  /** Languages that have published posts; the filter hides when there's only one. */
  languages: BlogLanguage[];
}

export function BlogPageClient({
  initialBlogs,
  languages,
}: BlogPageClientProps) {
  const t = useTranslations("Blog");
  const [blogs, setBlogs] = useState<Blog[]>(initialBlogs);
  const [selectedLanguage, setSelectedLanguage] = useState<
    BlogLanguage | "all"
  >("all");
  const [isLoading, setIsLoading] = useState(false);

  const handleLanguageChange = (language: BlogLanguage | "all") => {
    setSelectedLanguage(language);
    setIsLoading(true);

    const fetchBlogs = async () => {
      try {
        const params = new URLSearchParams();
        if (language !== "all") {
          params.append("language", language);
        }

        const apiUrl = `/api/blog?${params.toString()}`;

        const response = await fetch(apiUrl);

        if (response.ok) {
          const data = (await response.json()) as BlogApiResponse;
          setBlogs(data.blogs);
        } else {
          console.error(
            "Blog API error:",
            response.status,
            response.statusText,
          );
          // Fallback to client-side filtering
          if (language === "all") {
            setBlogs(initialBlogs);
          } else {
            setBlogs(initialBlogs.filter((blog) => blog.language === language));
          }
        }
      } catch (error) {
        console.error("Error fetching blogs:", error);
        // Fallback to client-side filtering
        if (language === "all") {
          setBlogs(initialBlogs);
        } else {
          setBlogs(initialBlogs.filter((blog) => blog.language === language));
        }
      } finally {
        setIsLoading(false);
      }
    };

    void fetchBlogs();
  };

  return (
    <div className="frame py-16 md:py-24">
      <SectionHeading
        as="h1"
        id="blog-title"
        title={t("title")}
        lead={t("lead")}
        className="mb-10"
        aside={
          <p className="text-sm font-semibold text-muted-foreground">
            {t("count", { count: blogs.length })}
          </p>
        }
      />

      {languages.length > 1 ? (
        <div
          role="group"
          aria-labelledby="blog-language-filter"
          className="mb-10 flex flex-col gap-4 border-y border-foreground/10 py-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p
            id="blog-language-filter"
            className="text-sm font-semibold text-foreground"
          >
            {t("filterLabel")}
          </p>
          <LanguageFilter
            languages={languages}
            selectedLanguage={selectedLanguage}
            onLanguageChange={handleLanguageChange}
          />
        </div>
      ) : null}

      {isLoading ? (
        <div
          className="divide-y divide-border border-y border-border"
          aria-busy="true"
          aria-label={t("loading")}
        >
          {Array.from({ length: 3 }, (_, i) => (
            <LoadingSkeleton
              key={i}
              variant="list"
              count={2}
              className="py-8"
            />
          ))}
        </div>
      ) : (
        <BlogsList blogs={blogs} />
      )}
    </div>
  );
}
