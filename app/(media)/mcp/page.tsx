/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { Metadata } from "next";
import { GitHubAskConsole } from "@/components/github";
import { githubCopy } from "@/components/github/GitHub.constants";
import { OG_IMAGE_SIZE } from "@/data/configs/seo";
import { localizedUrl, ogImagePath } from "@/lib/configs/seo";

const { title, description } = githubCopy.page;

/** Like the home page's MCP section, this playground is English-only. */
export const metadata: Metadata = {
  title: { absolute: `${title} | ColdByDefault` },
  description,
  alternates: {
    canonical: localizedUrl("/mcp", "en"),
  },
  openGraph: {
    title,
    description,
    url: localizedUrl("/mcp", "en"),
    type: "website",
    images: [{ url: ogImagePath("mcp"), ...OG_IMAGE_SIZE, alt: title }],
  },
};

export default function McpPlayground() {
  return (
    <main lang="en" className="frame py-16 md:py-24">
      <GitHubAskConsole variant="page" />
    </main>
  );
}
