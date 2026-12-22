/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { Metadata } from "next";
import { AboutPortfolioPage } from "@/components/aboutPortoPage";
import { ABOUT_PORTFOLIO_METADATA } from "@/data/hubs/about-portfolio.data";
import { OG_IMAGE_SIZE } from "@/data/configs/seo";
import { localizedUrl, ogImagePath } from "@/lib/configs/seo";

/** This technical page is deliberately authored and indexed in English. */
export const metadata: Metadata = {
  title: {
    absolute: `${ABOUT_PORTFOLIO_METADATA.title} | ColdByDefault`,
  },
  description: ABOUT_PORTFOLIO_METADATA.description,
  keywords: [...ABOUT_PORTFOLIO_METADATA.keywords],
  alternates: {
    canonical: localizedUrl("/about-portfolio", "en"),
  },
  openGraph: {
    title: ABOUT_PORTFOLIO_METADATA.title,
    description: ABOUT_PORTFOLIO_METADATA.description,
    url: localizedUrl("/about-portfolio", "en"),
    type: "website",
    images: [
      {
        url: ogImagePath("aboutPortfolio"),
        ...OG_IMAGE_SIZE,
        alt: ABOUT_PORTFOLIO_METADATA.title,
      },
    ],
  },
};

export default function PortfolioDocumentation() {
  return <AboutPortfolioPage />;
}
