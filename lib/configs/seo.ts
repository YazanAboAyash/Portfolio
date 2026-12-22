/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { Blog, BlogSEO, BlogStructuredData } from "@/types/hubs/blogs";
import type { SupportedLocale } from "@/types/configs/i18n";
import type {
  SEOConfig,
  LegalPageType,
  MediaSectionType,
  OgImageKey,
} from "@/types/configs/seo";
import {
  BASE_CONFIG,
  SEO_CONFIGS,
  seoConfigEN,
  legalPageContent,
  mediaSectionContent,
} from "@/data/configs/seo";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/data/configs/i18n";
import { isSupportedLocale, localizedPath } from "@/i18n/routing";

// Re-export configurations for backward compatibility
export { seoConfigEN };

/** Path of a generated social preview image (see `OG_IMAGE_LABELS`). */
export function ogImagePath(key: OgImageKey): string {
  return `/og/${key}.png`;
}

/** `locale` when it is one of the site's languages, otherwise English. */
function toSupportedLocale(locale: string): SupportedLocale {
  return isSupportedLocale(locale) ? locale : "en";
}

export function getConfigByLocale(locale: string): SEOConfig {
  return SEO_CONFIGS[toSupportedLocale(locale)];
}

/** Absolute URL of an unprefixed site path in a language. */
export function localizedUrl(path: string, locale: SupportedLocale): string {
  const localized = localizedPath(path, locale);
  return `${BASE_CONFIG.siteUrl}${localized === "/" ? "" : localized}`;
}

/**
 * Canonical and hreflang links of a page that exists in every language. The
 * plain URL is `x-default` because it redirects browsers to their language.
 */
function localizedAlternates(path: string, locale: SupportedLocale) {
  return {
    canonical: localizedUrl(path, locale),
    languages: {
      ...Object.fromEntries(
        SUPPORTED_LOCALES.map((code) => [code, localizedUrl(path, code)]),
      ),
      "x-default": localizedUrl(path, DEFAULT_LOCALE),
    },
  };
}

/**
 * URL of a blog post, always in the language it is written in. It opens under
 * every language prefix, but only this one is canonical.
 */
export function blogPostUrl(slug: string, language: string): string {
  return localizedUrl(`/blog/${slug}`, toSupportedLocale(language));
}

/**
 * The site and the person behind it, linked by `@id`. The `WebSite` block is
 * where search engines read the site name from, and `alternateName` ties the
 * handle "ColdByDefault" to the person.
 */
export function generateStructuredData(config: SEOConfig) {
  const personId = `${config.siteUrl}/#person`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${config.siteUrl}/#website`,
        url: config.siteUrl,
        name: config.siteName,
        alternateName: ["Cold By Default", config.structured.name],
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: config.structured.name,
        alternateName: config.siteName,
        jobTitle: config.structured.jobTitle,
        description: config.structured.description,
        url: config.siteUrl,
        image: `${config.siteUrl}${config.openGraph.image}`,
        email: config.structured.email,
        sameAs: config.structured.sameAs,
        knowsAbout: config.structured.skills,
        address: {
          "@type": "PostalAddress",
          addressLocality: config.structured.address.locality,
          postalCode: config.structured.address.postalCode,
          addressRegion: config.structured.address.region,
          addressCountry: config.structured.address.country,
        },
        worksFor: [
          { "@type": "Organization", name: "Botgenossen GmbH" },
          { "@type": "Organization", name: "avarno GmbH" },
        ],
      },
    ],
  };
}

/**
 * Generate SEO metadata for blog posts, in the post's own language
 */
export function generateBlogSEO(blog: Blog): BlogSEO {
  const config = getConfigByLocale(blog.language);
  const baseUrl = config.siteUrl;

  // Create title with fallback
  const blogTitle = blog.metaTitle || blog.title;
  const fullTitle = `${blogTitle} | ${config.siteName}`;

  // Create description with fallback
  const description =
    blog.metaDescription ||
    blog.excerpt ||
    `Read "${blog.title}" on ${config.siteName}. ${config.description}`;

  // Generate keywords from the category and title
  const keywords = [
    ...config.keywords,
    blog.category?.name,
    blog.title.split(" ").slice(0, 3), // First 3 words of title
  ].filter(Boolean) as string[];

  // Canonical URL
  const canonicalUrl = blogPostUrl(blog.slug, blog.language);

  // Open Graph image with fallback
  const ogImage = blog.featuredImage || `${baseUrl}${ogImagePath("blog")}`;

  return {
    title: fullTitle,
    description: description.slice(0, 160),
    keywords: [...new Set(keywords)],
    canonicalUrl,
    ogImage,
    ogTitle: blogTitle,
    ogDescription: description.slice(0, 200),
    twitterTitle: blogTitle,
    twitterDescription: description.slice(0, 120),
    twitterImage: ogImage,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.excerpt || blog.metaDescription || "",
      image: blog.featuredImage ? `${baseUrl}${blog.featuredImage}` : undefined,
      author: {
        "@type": "Person",
        name: config.structured.name,
        url: config.structured.github,
      },
      publisher: {
        "@type": "Organization",
        name: config.siteName,
        logo: `${baseUrl}/logoLight.png`,
      },
      datePublished:
        blog.publishedAt?.toISOString() || blog.createdAt.toISOString(),
      dateModified: blog.updatedAt.toISOString(),
      url: canonicalUrl,
      mainEntityOfPage: canonicalUrl,
      wordCount: blog.content.split(/\s+/).length,
      timeRequired: blog.readingTime ? `PT${blog.readingTime}M` : undefined,
      keywords: blog.category ? [blog.category.name] : [],
      articleSection: blog.category?.name,
      about: blog.category?.description,
    } as BlogStructuredData,
  };
}

// Common metadata structure builder to reduce duplication
function buildCommonMetadata(
  title: string,
  description: string,
  keywords: string[],
  path: string,
  locale: SupportedLocale,
  imageUrl: string,
) {
  const config = SEO_CONFIGS[locale];
  const alternates = localizedAlternates(path, locale);

  return {
    title: {
      absolute: `${title} | ${config.siteName}`,
    },
    description,
    keywords: [...config.keywords, ...keywords],
    authors: [{ name: config.author }],
    creator: config.author,
    publisher: config.siteName,
    metadataBase: new URL(config.siteUrl),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: config.siteName,
      type: "website" as const,
      locale: config.locale,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${title} - ${config.siteName}`,
        },
      ],
    },
    twitter: {
      card: config.twitter.cardType,
      title,
      description,
      creator: config.twitter.handle,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large" as const,
        "max-snippet": -1,
      },
    },
  };
}

/**
 * Generate SEO metadata for the homepage.
 *
 * Can't reuse `buildCommonMetadata` as-is: `config.title` here is already the
 * complete homepage title (e.g. "ColdByDefault | Yazan Abo-Ayash – Full-Stack
 * Developer & AI Engineer"), while `buildCommonMetadata` appends
 * `| ${siteName}` on top of whatever title it's given — that would double up
 * the site name. This mirrors `buildCommonMetadata`'s shape otherwise.
 */
export function generateHomeSEO(locale: string) {
  const config = getConfigByLocale(locale);
  const alternates = localizedAlternates("/", toSupportedLocale(locale));
  const imageUrl = config.openGraph.image;

  return {
    title: {
      absolute: config.title,
    },
    description: config.description,
    keywords: config.keywords,
    authors: [{ name: config.author }],
    creator: config.author,
    publisher: config.siteName,
    metadataBase: new URL(config.siteUrl),
    alternates,
    openGraph: {
      title: config.openGraph.title,
      description: config.openGraph.description,
      url: alternates.canonical,
      siteName: config.siteName,
      type: "website" as const,
      locale: config.locale,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: config.openGraph.imageAlt,
        },
      ],
    },
    twitter: {
      card: config.twitter.cardType,
      title: config.openGraph.title,
      description: config.openGraph.description,
      creator: config.twitter.handle,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large" as const,
        "max-snippet": -1,
      },
    },
  };
}

/**
 * Generate SEO metadata for legal pages (privacy, impressum)
 */
export function generateLegalPageSEO(
  pageType: LegalPageType,
  locale: string,
) {
  const language = toSupportedLocale(locale);
  const content = legalPageContent[pageType][language];
  const imageUrl = `${BASE_CONFIG.siteUrl}${ogImagePath("legal")}`;

  return buildCommonMetadata(
    content.title,
    content.description,
    content.keywords,
    content.path,
    language,
    imageUrl,
  );
}

/**
 * Generate SEO metadata for media section pages
 */
export function generateMediaSectionSEO(
  section: MediaSectionType,
  locale: string,
) {
  const language = toSupportedLocale(locale);
  const content = mediaSectionContent[section][language];
  const imageUrl = `${BASE_CONFIG.siteUrl}${ogImagePath(section)}`;

  return buildCommonMetadata(
    content.title,
    content.description,
    content.keywords,
    content.path,
    language,
    imageUrl,
  );
}
