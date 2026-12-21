/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { stackGroups } from "@/data/main/capabilitiesData";
import { socialLinks } from "@/data/main/footerLinks";
import type { TwitterCardType } from "@/types/configs/metadata";
import type {
  SEOConfig,
  LegalPageContent,
  MediaSectionContent,
  OgImageKey,
} from "@/types/configs/seo";

/**
 * Social preview images, generated at build time by `app/og/[image]/route.tsx`
 * and served at `/og/<key>.png`. Each maps to the `messages/en.json` key of the
 * label shown on its card; the home card (null) shows the name instead.
 */
export const OG_IMAGE_LABELS: Record<OgImageKey, string | null> = {
  home: null,
  about: "Navigation.about",
  blog: "Navigation.blog",
  projects: "Navigation.projects",
  aboutPortfolio: "Footer.links.aboutSite",
  mcp: "Footer.links.mcp",
  feedback: "Navigation.feedback",
  legal: "Navigation.legal",
};

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

// Common keywords to reduce duplication
const COMMON_TECH_KEYWORDS = [
  "React",
  "Next.js",
  "Node.js",
  "AI",
  "Automation",
  "RAG Systems",
  "MVP development",
  "TypeScript",
  "JavaScript",
  "n8n",
  "AI Agent",
];

const COMMON_ROLE_KEYWORDS_EN = [
  "Full Stack Developer",
  "AI Engineer",
  "Web Developer",
  "Frontend Developer",
  "Backend Developer",
  "LLM Application Developer",
  "RAG Systems Developer",
];

const COMMON_ROLE_KEYWORDS_DE = [
  "Full Stack Entwickler",
  "AI Engineer",
  "KI-Entwickler",
  "Web Entwickler",
  "Frontend Entwickler",
  "Backend Entwickler",
  "LLM-Anwendungsentwickler",
  "RAG Systementwickler",
];

const COMMON_CONCEPTS_EN = [
  "ColdByDefault",
  "Yazan Abo-Ayash",
  "Portfolio",
  "API Development",
  "Responsive Design",
  "Modern Web Technologies",
  "AI Engineering",
  "LLM Applications",
  "RAG Systems",
  "AI Agents",
  "Prompt Engineering",
  "Context Engineering",
  "Microsoft Azure",
];

const COMMON_CONCEPTS_DE = [
  "ColdByDefault",
  "Yazan Abo-Ayash",
  "Portfolio",
  "API Entwicklung",
  "Responsive Design",
  "Moderne Webtechnologien",
  "AI Engineering",
  "LLM-Anwendungen",
  "RAG Systeme",
  "KI-Agenten",
  "Prompt Engineering",
  "Context Engineering",
  "Microsoft Azure",
];

// Regional keywords so people searching for developers around Schwetzingen /
// the Rhein-Neckar metro area find the portfolio. German set is the primary target; English set is a lighter subset for
// non-German searchers who still search by region name.
const REGIONAL_KEYWORDS_DE = [
  "Webentwickler Mannheim",
  "Full Stack Entwickler Rhein-Neckar",
  "Webentwicklung Ludwigshafen",
  "Softwareentwicklung Metropolregion Rhein-Neckar",
];

const REGIONAL_KEYWORDS_EN = [
  "Web Developer Rhein-Neckar",
  "Web Developer Mannheim",
  "Web Developer Heidelberg",
  "Full Stack Developer Schwetzingen Germany",
];

// Base configuration with shared values to reduce duplication
export const BASE_CONFIG = {
  author: "Yazan Abo-Ayash (ColdByDefault™)",
  siteUrl: "https://coldbydefault.com",
  siteName: "ColdByDefault",
  twitter: {
    handle: "@ccoldbydefault",
    cardType: "summary_large_image" as TwitterCardType,
  },
  structured: {
    name: "Yazan Abo-Ayash",
    email: "contact@yazan-abo-ayash.de",
    github: "https://github.com/yazanaboayash",
    // Every public profile, so search engines tie them to one person
    sameAs: [
      ...socialLinks.map((link) => link.href),
      "https://github.com/coldbydefault",
      "https://www.npmjs.com/package/@coldbydefault/next-seo-lite",
    ],
    // Tool names come from the stack shown on the home page, so the two lists
    // cannot drift apart; only the concepts are listed here.
    skills: [
      ...stackGroups.flatMap((group) => group.tools.map((tool) => tool.name)),
      "AI Engineering",
      "Large Language Models (LLM)",
      "RAG Systems",
      "RAG with Source Citations",
      "AI Agents",
      "Context Engineering",
      "Prompt Engineering",
      "Workflow Automation",
      "Speech-to-Text and Text-to-Speech",
    ],
    // City + postal code only — the exact street address stays confined to the
    // Impressum.
    address: {
      locality: "Schwetzingen",
      postalCode: "68723",
      region: "Baden-Württemberg",
      country: "DE",
    },
  },
};

// English SEO Configuration
export const seoConfigEN: SEOConfig = {
  title:
    "ColdByDefault | Yazan Abo-Ayash – Full-Stack Developer & AI Engineer",
  description:
    "ColdByDefault is Yazan Abo-Ayash, Full-Stack Developer & AI Engineer: production web apps with Next.js and TypeScript, RAG systems, AI agents and MCP servers.",
  keywords: [
    ...COMMON_ROLE_KEYWORDS_EN,
    ...COMMON_TECH_KEYWORDS.map((tech) => `${tech} Developer`),
    ...COMMON_CONCEPTS_EN,
    ...REGIONAL_KEYWORDS_EN,
  ],
  ...BASE_CONFIG,
  locale: "en_US",
  alternateLocales: ["de_DE"],
  openGraph: {
    title: "ColdByDefault | Yazan Abo-Ayash – Full-Stack Developer & AI Engineer",
    description:
      "Full-Stack Developer & AI Engineer building production web applications and LLM features: RAG systems, AI agents and MCP servers.",
    type: "website",
    image: "/og/home.png",
    imageAlt: "ColdByDefault™ Portfolio - Full-Stack Developer & AI Engineer",
  },
  structured: {
    ...BASE_CONFIG.structured,
    jobTitle: "Full-Stack Developer & AI Engineer",
    description:
      "Full-Stack Developer & AI Engineer, known online as ColdByDefault, specializing in Next.js, TypeScript, LLM applications, RAG systems, AI agents and MCP servers.",
  },
};

// German SEO Configuration
export const seoConfigDE: SEOConfig = {
  title:
    "ColdByDefault | Yazan Abo-Ayash – Full-Stack-Entwickler & AI Engineer",
  description:
    "ColdByDefault ist Yazan Abo-Ayash, Full-Stack-Entwickler & AI Engineer: produktive Web-Apps mit Next.js und TypeScript, RAG-Systeme, KI-Agenten und MCP-Server.",
  keywords: [
    ...COMMON_ROLE_KEYWORDS_DE,
    ...COMMON_TECH_KEYWORDS.map((tech) => `${tech} Entwickler`),
    "Informatik",
    "Webentwicklung Deutschland",
    "Programmierer",
    "Softwareentwickler",
    "AI Entwickler",
    "Automatisierungsentwickler",
    "MVP Entwicklung",
    ...COMMON_CONCEPTS_DE,
    ...REGIONAL_KEYWORDS_DE,
  ],
  ...BASE_CONFIG,
  locale: "de_DE",
  alternateLocales: ["en_US"],
  openGraph: {
    title: "ColdByDefault | Yazan Abo-Ayash – Full-Stack-Entwickler & AI Engineer",
    description:
      "Full-Stack-Entwickler & AI Engineer: produktive Webanwendungen und LLM-Features – RAG-Systeme, KI-Agenten und MCP-Server.",
    type: "website",
    image: "/og/home.png",
    imageAlt: "ColdByDefault™ Portfolio - Full-Stack-Entwickler & AI Engineer",
  },
  structured: {
    ...BASE_CONFIG.structured,
    jobTitle: "Full-Stack-Entwickler & AI Engineer",
    description:
      "Full-Stack-Entwickler & AI Engineer, online bekannt als ColdByDefault, spezialisiert auf Next.js, TypeScript, LLM-Anwendungen, RAG-Systeme, KI-Agenten und MCP-Server.",
  },
};

// Legal page content data
export const legalPageContent: LegalPageContent = {
  privacy: {
    en: {
      title: "Privacy Policy",
      description:
        "Learn how we collect, use, and protect your personal information on our website.",
      keywords: [
        "privacy policy",
        "data protection",
        "GDPR",
        "personal information",
        "cookies",
      ],
      path: "/privacy",
    },
    de: {
      title: "Datenschutzerklärung",
      description:
        "Erfahren Sie, wie wir Ihre persönlichen Daten auf unserer Website sammeln, verwenden und schützen.",
      keywords: [
        "Datenschutzerklärung",
        "Datenschutz",
        "DSGVO",
        "persönliche Daten",
        "Cookies",
      ],
      path: "/privacy",
    },
  },
  impressum: {
    en: {
      title: "Legal Notice",
      description:
        "Legal information and contact details as required by German law.",
      keywords: [
        "legal notice",
        "impressum",
        "contact information",
        "legal requirements",
      ],
      path: "/impressum",
    },
    de: {
      title: "Impressum",
      description:
        "Rechtliche Informationen und Kontaktdaten nach deutschem Recht.",
      keywords: [
        "Impressum",
        "rechtliche Informationen",
        "Kontaktdaten",
        "Anbieterkennzeichnung",
      ],
      path: "/impressum",
    },
  },
};

// Media section content data
export const mediaSectionContent: MediaSectionContent = {
  about: {
    en: {
      title: "About Me - Full-Stack Developer & AI Engineer",
      description:
        "About Yazan Abo-Ayash (ColdByDefault): full-stack developer and AI engineer, employed full-time at avarno GmbH and Botgenossen GmbH, working with Next.js, TypeScript, RAG systems and AI agents.",
      keywords: [
        "about",
        "developer",
        "full stack",
        ...COMMON_TECH_KEYWORDS,
        "web development",
        "software engineer",
        "avarno GmbH",
        "Botgenossen GmbH",
        "ColdByDefault",
      ],
      path: "/about",
    },
    de: {
      title: "Über mich - Full-Stack-Entwickler & AI Engineer",
      description:
        "Über Yazan Abo-Ayash (ColdByDefault): Full-Stack-Entwickler und AI Engineer, in Vollzeit bei der avarno GmbH und der Botgenossen GmbH, mit Next.js, TypeScript, RAG-Systemen und KI-Agenten.",
      keywords: [
        "über mich",
        "Entwickler",
        "Full Stack",
        ...COMMON_TECH_KEYWORDS,
        "Webentwicklung",
        "Software Ingenieur",
        "avarno GmbH",
        "Botgenossen GmbH",
        "ColdByDefault",
      ],
      path: "/about",
    },
  },
  blog: {
    en: {
      title: "Blog - Web Development & Technology",
      description:
        "Discover articles about web development, programming, and technology. Sharing insights and tutorials on modern development practices.",
      keywords: [
        "blog",
        "articles",
        "tutorials",
        "web development",
        "programming",
        "technology",
        ...COMMON_TECH_KEYWORDS.slice(0, 2), // Just Next.js and React for blog
      ],
      path: "/blog",
    },
    de: {
      title: "Blog - Webentwicklung & Technologie",
      description:
        "Entdecken Sie Artikel über Webentwicklung, Programmierung und Technologie. Teilen von Einblicken und Tutorials zu modernen Entwicklungspraktiken.",
      keywords: [
        "Blog",
        "Artikel",
        "Tutorials",
        "Webentwicklung",
        "Programmierung",
        "Technologie",
        ...COMMON_TECH_KEYWORDS.slice(0, 2), // Just Next.js and React for blog
      ],
      path: "/blog",
    },
  },
  projects: {
    en: {
      title: "Projects - Full Stack Development Showcase",
      description:
        "Explore my portfolio of web development projects, including full-stack applications, React components, and modern web solutions.",
      keywords: [
        "projects",
        "portfolio",
        "web development",
        "full stack",
        ...COMMON_TECH_KEYWORDS.slice(0, 3), // React, Next.js, Node.js
        "applications",
      ],
      path: "/projects",
    },
    de: {
      title: "Projekte - Full Stack Entwicklung Showcase",
      description:
        "Entdecken Sie mein Portfolio von Webentwicklungsprojekten, einschließlich Full-Stack-Anwendungen, React-Komponenten und modernen Web-Lösungen.",
      keywords: [
        "Projekte",
        "Portfolio",
        "Webentwicklung",
        "Full Stack",
        ...COMMON_TECH_KEYWORDS.slice(0, 3), // React, Next.js, Node.js
        "Anwendungen",
      ],
      path: "/projects",
    },
  },
  feedback: {
    en: {
      title: "Feedback",
      description:
        "Leave feedback about Yazan Abo-Ayash or this site, and read what other visitors said. Every entry is moderated and approved by hand.",
      keywords: ["feedback", "visitor feedback", "testimonials"],
      path: "/feedback",
    },
    de: {
      title: "Feedback",
      description:
        "Geben Sie Feedback zu Yazan Abo-Ayash oder dieser Website und lesen Sie, was andere Besucher gesagt haben. Jeder Eintrag wird moderiert und von Hand freigegeben.",
      keywords: ["Feedback", "Besucher-Feedback", "Referenzen"],
      path: "/feedback",
    },
  },
  aboutPortfolio: {
    en: {
      title: "About This Portfolio - Architecture & Tech Stack",
      description:
        "A technical walkthrough of how this portfolio is built: Next.js App Router architecture, tech stack, workflows, and performance metrics.",
      keywords: [
        "portfolio architecture",
        "tech stack",
        ...COMMON_TECH_KEYWORDS,
        "App Router",
        "web performance",
      ],
      path: "/about-portfolio",
    },
    de: {
      title: "Über dieses Portfolio - Architektur & Tech-Stack",
      description:
        "Ein technischer Einblick in den Aufbau dieses Portfolios: Next.js App-Router-Architektur, Tech-Stack, Workflows und Performance-Kennzahlen.",
      keywords: [
        "Portfolio Architektur",
        "Tech-Stack",
        ...COMMON_TECH_KEYWORDS,
        "App Router",
        "Web Performance",
      ],
      path: "/about-portfolio",
    },
  },
};
