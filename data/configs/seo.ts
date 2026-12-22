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
import type { SupportedLocale } from "@/types/configs/i18n";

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
const seoConfigDE: SEOConfig = {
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

// Spanish, French and Swedish carry a shorter keyword list: the brand, the
// roles and the shared tech terms.
const COMMON_BRAND_KEYWORDS = ["ColdByDefault", "Yazan Abo-Ayash", "Portfolio"];

// Spanish SEO Configuration
const seoConfigES: SEOConfig = {
  title: "ColdByDefault | Yazan Abo-Ayash – Desarrollador Full-Stack e Ingeniero de IA",
  description:
    "ColdByDefault es Yazan Abo-Ayash, desarrollador full-stack e ingeniero de IA: aplicaciones web con Next.js y TypeScript, sistemas RAG, agentes de IA y servidores MCP.",
  keywords: [
    ...COMMON_BRAND_KEYWORDS,
    "Desarrollador Full-Stack",
    "Ingeniero de IA",
    "Desarrollador Web",
    "Aplicaciones LLM",
    "Sistemas RAG",
    "Agentes de IA",
    ...COMMON_TECH_KEYWORDS,
  ],
  ...BASE_CONFIG,
  locale: "es_ES",
  openGraph: {
    title: "ColdByDefault | Yazan Abo-Ayash – Desarrollador Full-Stack e Ingeniero de IA",
    description:
      "Desarrollador full-stack e ingeniero de IA: aplicaciones web en producción y funciones con LLM, como sistemas RAG, agentes de IA y servidores MCP.",
    type: "website",
    image: "/og/home.png",
    imageAlt: "Portfolio de ColdByDefault™ - Desarrollador Full-Stack e Ingeniero de IA",
  },
  structured: {
    ...BASE_CONFIG.structured,
    jobTitle: "Desarrollador Full-Stack e Ingeniero de IA",
    description:
      "Desarrollador full-stack e ingeniero de IA, conocido en línea como ColdByDefault, especializado en Next.js, TypeScript, aplicaciones LLM, sistemas RAG, agentes de IA y servidores MCP.",
  },
};

// French SEO Configuration
const seoConfigFR: SEOConfig = {
  title: "ColdByDefault | Yazan Abo-Ayash – Développeur Full-Stack & Ingénieur IA",
  description:
    "ColdByDefault, c'est Yazan Abo-Ayash, développeur full-stack et ingénieur IA : applications web avec Next.js et TypeScript, systèmes RAG, agents IA et serveurs MCP.",
  keywords: [
    ...COMMON_BRAND_KEYWORDS,
    "Développeur Full-Stack",
    "Ingénieur IA",
    "Développeur Web",
    "Applications LLM",
    "Systèmes RAG",
    "Agents IA",
    ...COMMON_TECH_KEYWORDS,
  ],
  ...BASE_CONFIG,
  locale: "fr_FR",
  openGraph: {
    title: "ColdByDefault | Yazan Abo-Ayash – Développeur Full-Stack & Ingénieur IA",
    description:
      "Développeur full-stack et ingénieur IA : applications web en production et fonctionnalités LLM, dont systèmes RAG, agents IA et serveurs MCP.",
    type: "website",
    image: "/og/home.png",
    imageAlt: "Portfolio ColdByDefault™ - Développeur Full-Stack & Ingénieur IA",
  },
  structured: {
    ...BASE_CONFIG.structured,
    jobTitle: "Développeur Full-Stack & Ingénieur IA",
    description:
      "Développeur full-stack et ingénieur IA, connu en ligne sous le nom de ColdByDefault, spécialisé en Next.js, TypeScript, applications LLM, systèmes RAG, agents IA et serveurs MCP.",
  },
};

// Swedish SEO Configuration
const seoConfigSV: SEOConfig = {
  title: "ColdByDefault | Yazan Abo-Ayash – Fullstack-utvecklare & AI-ingenjör",
  description:
    "ColdByDefault är Yazan Abo-Ayash, fullstack-utvecklare och AI-ingenjör: webbapplikationer med Next.js och TypeScript, RAG-system, AI-agenter och MCP-servrar.",
  keywords: [
    ...COMMON_BRAND_KEYWORDS,
    "Fullstack-utvecklare",
    "AI-ingenjör",
    "Webbutvecklare",
    "LLM-applikationer",
    "RAG-system",
    "AI-agenter",
    ...COMMON_TECH_KEYWORDS,
  ],
  ...BASE_CONFIG,
  locale: "sv_SE",
  openGraph: {
    title: "ColdByDefault | Yazan Abo-Ayash – Fullstack-utvecklare & AI-ingenjör",
    description:
      "Fullstack-utvecklare och AI-ingenjör: webbapplikationer i produktion och LLM-funktioner som RAG-system, AI-agenter och MCP-servrar.",
    type: "website",
    image: "/og/home.png",
    imageAlt: "ColdByDefault™ portfolio - Fullstack-utvecklare & AI-ingenjör",
  },
  structured: {
    ...BASE_CONFIG.structured,
    jobTitle: "Fullstack-utvecklare & AI-ingenjör",
    description:
      "Fullstack-utvecklare och AI-ingenjör, känd på nätet som ColdByDefault, med inriktning på Next.js, TypeScript, LLM-applikationer, RAG-system, AI-agenter och MCP-servrar.",
  },
};

export const SEO_CONFIGS: Record<SupportedLocale, SEOConfig> = {
  en: seoConfigEN,
  de: seoConfigDE,
  es: seoConfigES,
  fr: seoConfigFR,
  sv: seoConfigSV,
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
    es: {
      title: "Política de privacidad",
      description:
        "Qué datos personales se tratan en este sitio web, con qué fin y qué derechos tiene usted.",
      keywords: [
        "política de privacidad",
        "protección de datos",
        "RGPD",
        "cookies",
      ],
      path: "/privacy",
    },
    fr: {
      title: "Politique de confidentialité",
      description:
        "Quelles données personnelles sont traitées sur ce site, dans quel but, et quels sont vos droits.",
      keywords: [
        "politique de confidentialité",
        "protection des données",
        "RGPD",
        "cookies",
      ],
      path: "/privacy",
    },
    sv: {
      title: "Integritetspolicy",
      description:
        "Vilka personuppgifter som behandlas på den här webbplatsen, varför, och vilka rättigheter du har.",
      keywords: [
        "integritetspolicy",
        "dataskydd",
        "GDPR",
        "cookies",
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
    es: {
      title: "Aviso legal",
      description:
        "Información legal y datos de contacto exigidos por la legislación alemana.",
      keywords: [
        "aviso legal",
        "impressum",
        "datos de contacto",
      ],
      path: "/impressum",
    },
    fr: {
      title: "Mentions légales",
      description:
        "Informations légales et coordonnées exigées par le droit allemand.",
      keywords: [
        "mentions légales",
        "impressum",
        "coordonnées",
      ],
      path: "/impressum",
    },
    sv: {
      title: "Juridisk information",
      description:
        "Juridisk information och kontaktuppgifter enligt tysk lag.",
      keywords: [
        "juridisk information",
        "impressum",
        "kontaktuppgifter",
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
    es: {
      title: "Sobre mí - Desarrollador Full-Stack e Ingeniero de IA",
      description:
        "Sobre Yazan Abo-Ayash (ColdByDefault): desarrollador full-stack e ingeniero de IA, empleado a tiempo completo en avarno GmbH y Botgenossen GmbH, con Next.js, TypeScript, sistemas RAG y agentes de IA.",
      keywords: [
        "sobre mí",
        "desarrollador full-stack",
        "ingeniero de IA",
        "avarno GmbH",
        "Botgenossen GmbH",
        "ColdByDefault",
        ...COMMON_TECH_KEYWORDS,
      ],
      path: "/about",
    },
    fr: {
      title: "À propos - Développeur Full-Stack & Ingénieur IA",
      description:
        "À propos de Yazan Abo-Ayash (ColdByDefault) : développeur full-stack et ingénieur IA, salarié à temps plein chez avarno GmbH et Botgenossen GmbH, avec Next.js, TypeScript, systèmes RAG et agents IA.",
      keywords: [
        "à propos",
        "développeur full-stack",
        "ingénieur IA",
        "avarno GmbH",
        "Botgenossen GmbH",
        "ColdByDefault",
        ...COMMON_TECH_KEYWORDS,
      ],
      path: "/about",
    },
    sv: {
      title: "Om mig - Fullstack-utvecklare & AI-ingenjör",
      description:
        "Om Yazan Abo-Ayash (ColdByDefault): fullstack-utvecklare och AI-ingenjör, heltidsanställd på avarno GmbH och Botgenossen GmbH, med Next.js, TypeScript, RAG-system och AI-agenter.",
      keywords: [
        "om mig",
        "fullstack-utvecklare",
        "AI-ingenjör",
        "avarno GmbH",
        "Botgenossen GmbH",
        "ColdByDefault",
        ...COMMON_TECH_KEYWORDS,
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
    es: {
      title: "Blog - Desarrollo web y tecnología",
      description:
        "Artículos sobre desarrollo web, programación y tecnología: experiencias y tutoriales sobre prácticas de desarrollo modernas.",
      keywords: [
        "blog",
        "artículos",
        "tutoriales",
        "desarrollo web",
        "programación",
        ...COMMON_TECH_KEYWORDS.slice(0, 2),
      ],
      path: "/blog",
    },
    fr: {
      title: "Blog - Développement web & technologie",
      description:
        "Articles sur le développement web, la programmation et la technologie : retours d'expérience et tutoriels sur les pratiques de développement modernes.",
      keywords: [
        "blog",
        "articles",
        "tutoriels",
        "développement web",
        "programmation",
        ...COMMON_TECH_KEYWORDS.slice(0, 2),
      ],
      path: "/blog",
    },
    sv: {
      title: "Blogg - Webbutveckling & teknik",
      description:
        "Artiklar om webbutveckling, programmering och teknik: erfarenheter och guider om moderna arbetssätt inom utveckling.",
      keywords: [
        "blogg",
        "artiklar",
        "guider",
        "webbutveckling",
        "programmering",
        ...COMMON_TECH_KEYWORDS.slice(0, 2),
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
    es: {
      title: "Proyectos - Desarrollo Full-Stack",
      description:
        "Mis proyectos de desarrollo web: aplicaciones full-stack, componentes de React y soluciones web modernas.",
      keywords: [
        "proyectos",
        "portfolio",
        "desarrollo web",
        "full-stack",
        "aplicaciones",
        ...COMMON_TECH_KEYWORDS.slice(0, 3),
      ],
      path: "/projects",
    },
    fr: {
      title: "Projets - Développement Full-Stack",
      description:
        "Mes projets de développement web : applications full-stack, composants React et solutions web modernes.",
      keywords: [
        "projets",
        "portfolio",
        "développement web",
        "full-stack",
        "applications",
        ...COMMON_TECH_KEYWORDS.slice(0, 3),
      ],
      path: "/projects",
    },
    sv: {
      title: "Projekt - Fullstack-utveckling",
      description:
        "Mina webbutvecklingsprojekt: fullstack-applikationer, React-komponenter och moderna webblösningar.",
      keywords: [
        "projekt",
        "portfolio",
        "webbutveckling",
        "fullstack",
        "applikationer",
        ...COMMON_TECH_KEYWORDS.slice(0, 3),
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
    es: {
      title: "Opiniones",
      description:
        "Deje su opinión sobre Yazan Abo-Ayash o este sitio y lea lo que han dicho otros visitantes. Cada entrada se modera y se aprueba a mano.",
      keywords: [
        "opiniones",
        "opiniones de visitantes",
        "testimonios",
      ],
      path: "/feedback",
    },
    fr: {
      title: "Avis",
      description:
        "Laissez un avis sur Yazan Abo-Ayash ou sur ce site et lisez ceux des autres visiteurs. Chaque avis est modéré et approuvé à la main.",
      keywords: [
        "avis",
        "avis des visiteurs",
        "témoignages",
      ],
      path: "/feedback",
    },
    sv: {
      title: "Feedback",
      description:
        "Lämna feedback om Yazan Abo-Ayash eller webbplatsen och läs vad andra besökare har sagt. Varje inlägg modereras och godkänns för hand.",
      keywords: [
        "feedback",
        "besökarfeedback",
        "omdömen",
      ],
      path: "/feedback",
    },
  },
};
