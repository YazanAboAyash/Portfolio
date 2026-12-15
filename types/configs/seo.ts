/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { TwitterCardType } from "@/types/configs/metadata";

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string[];
  author: string;
  siteUrl: string;
  siteName: string;
  locale: string;
  alternateLocales: string[];
  openGraph: {
    title: string;
    description: string;
    type: string;
    image: string;
    imageAlt: string;
  };
  twitter: {
    handle: string;
    cardType: TwitterCardType;
  };
  structured: {
    name: string;
    jobTitle: string;
    description: string;
    skills: string[];
    address: {
      locality: string;
      postalCode: string;
      region: string;
      country: string;
    };
    email: string;
    github: string;
    linkedIn?: string;
  };
}

export interface PageContent {
  title: string;
  description: string;
  keywords: string[];
  path: string;
}

export interface LegalPageContent {
  privacy: {
    en: PageContent;
    de: PageContent;
  };
  impressum: {
    en: PageContent;
    de: PageContent;
  };
  terms: {
    en: PageContent;
    de: PageContent;
  };
}

export interface MediaSectionContent {
  about: {
    en: PageContent;
    de: PageContent;
  };
  blog: {
    en: PageContent;
    de: PageContent;
  };
  projects: {
    en: PageContent;
    de: PageContent;
  };
  library: {
    en: PageContent;
    de: PageContent;
  };
  aboutPortfolio: {
    en: PageContent;
    de: PageContent;
  };
}

export type LegalPageType = "privacy" | "impressum" | "terms";
export type MediaSectionType =
  | "about"
  | "blog"
  | "projects"
  | "library"
  | "aboutPortfolio";

/** A generated social preview image, served at `/og/<key>.png`. */
export type OgImageKey =
  | "home"
  | "about"
  | "blog"
  | "projects"
  | "aboutPortfolio"
  | "mcp"
  | "legal";
