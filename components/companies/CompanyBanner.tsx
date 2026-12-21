/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { companiesData, type CompanyLogo } from "@/data/main/companiesData";

/**
 * The current employers as a static row under the hero: logo, name and the
 * year the work started, each linking to the company's site.
 */
export function CompanyBanner({ className }: { className?: string }) {
  const t = useTranslations("Home");

  return (
    <ul className={cn("grid gap-2 sm:grid-cols-2", className)}>
      {companiesData.map((company) => (
        <li key={company.id}>
          <Link
            href={company.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 bg-surface px-5 py-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {/* Logos are drawn in the page ink: black in light mode, white in
                dark. Fixed height, natural width: one mark is a wide wordmark,
                the other a square icon. */}
            <Image
              src={company.logo}
              alt=""
              width={120}
              height={48}
              className="h-9 w-auto max-w-28 shrink-0 object-contain brightness-0 grayscale dark:invert"
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-base font-semibold">
                {company.name}
              </span>
              {/* Not text-muted-foreground: on bg-surface it misses AA contrast */}
              <span className="text-sm text-foreground/80">
                {t("companySince", { year: company.since })}
              </span>
            </span>
            <ArrowUpRight
              className="ml-auto size-4 shrink-0 text-foreground/80"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export { type CompanyLogo, companiesData };
