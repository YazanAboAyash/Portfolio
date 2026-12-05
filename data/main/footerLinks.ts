/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { feedbackSectionHref } from "@/data/configs/feedback";
import type { FooterLink } from "@/types/main/footer";

export interface LinkItem {
  href: string;
  label: string;
  icon?: string;
  ariaLabel?: string;
  isExternal?: boolean;
  variant?: "text" | "social" | "credit";
}

export const legalLinks: FooterLink[] = [
  { href: "/impressum", labelKey: "impressum" },
  { href: "/privacy", labelKey: "privacy" },
];

export const footerNavLinks: FooterLink[][] = [
  [
    { href: "/projects", labelKey: "work" },
    { href: "/about", labelKey: "about" },
    { href: "/blog", labelKey: "blog" },
    { href: feedbackSectionHref, labelKey: "feedback" },
  ],
];

export const developerLinks: FooterLink[] = [
  { href: "/about-portfolio", labelKey: "aboutSite" },
  { href: "/mcp", labelKey: "mcp" },
  {
    href: "https://docs.coldbydefault.com/",
    labelKey: "docs",
    isExternal: true,
  },
];

export const socialLinks: LinkItem[] = [
  {
    href: "https://x.com/ccoldbydefault",
    label: "X",
    icon: "SiX",
    ariaLabel: "Follow ColdByDefault on X (Twitter)",
    isExternal: true,
    variant: "social" as const,
  },
  {
    href: "https://www.instagram.com/cold.by.default",
    label: "Instagram",
    icon: "SiInstagram",
    ariaLabel: "Follow ColdByDefault on Instagram",
    isExternal: true,
    variant: "social" as const,
  },
  {
    href: "https://github.com/yazanaboayash",
    label: "GitHub",
    icon: "SiGithub",
    ariaLabel: "Visit ColdByDefault GitHub profile",
    isExternal: true,
    variant: "social" as const,
  },
  {
    href: "https://www.linkedin.com/in/yazan-a-a-465b44312/",
    label: "LinkedIn",
    icon: "FaLinkedin",
    ariaLabel: "Connect with ColdByDefault on LinkedIn",
    isExternal: true,
    variant: "social" as const,
  },
];
