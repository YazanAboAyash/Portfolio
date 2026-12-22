/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { SupportedLocale } from "@/types/configs/i18n";
import type { TwitterCardType } from "@/types/configs/metadata";

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string[];
  author: string;
  siteUrl: string;
  siteName: string;
  locale: string;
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
    sameAs: string[];
  };
}

export interface PageContent {
  title: string;
  description: string;
  keywords: string[];
  path: string;
}

export type LegalPageType = "privacy" | "impressum";
export type MediaSectionType = "about" | "blog" | "projects" | "feedback";

export type LegalPageContent = Record<
  LegalPageType,
  Record<SupportedLocale, PageContent>
>;

export type MediaSectionContent = Record<
  MediaSectionType,
  Record<SupportedLocale, PageContent>
>;

/** A generated social preview image, served at `/og/<key>.png`. */
export type OgImageKey =
  | "home"
  | "about"
  | "blog"
  | "projects"
  | "aboutPortfolio"
  | "mcp"
  | "feedback"
  | "legal";
