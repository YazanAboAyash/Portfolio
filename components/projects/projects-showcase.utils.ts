/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { UseProjectLogicReturn, Project } from "@/types/hubs/projects";

/** Square v7 link buttons on project rows and cards. */
export const projectLinkBase =
  "inline-flex min-h-10 items-center gap-1.5 px-3.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
export const projectLinkQuiet = "bg-background hover:bg-surface-2";
export const projectLinkPrimary =
  "bg-primary text-primary-foreground hover:bg-primary/85";

/**
 * Derives the GitHub social preview (OG) image URL from a repo URL.
 * Returns null when githubUrl is empty.
 */
export function getGithubOgImage(githubUrl: string): string | null {
  if (!githubUrl) return null;
  try {
    const { pathname } = new URL(githubUrl);
    // pathname = "/OWNER/REPO" — strip leading slash
    const path = pathname.replace(/^\//, "").replace(/\.git$/, "");
    if (!path || !path.includes("/")) return null;
    return `https://opengraph.githubassets.com/1/${path}`;
  } catch {
    return null;
  }
}

/**
 * Custom hook for handling project card logic
 */
export function useProjectLogic(): UseProjectLogicReturn {
  const [copied, setCopied] = useState(false);

  const handleCopyCloneLink = useCallback(async (githubUrl: string) => {
    const cloneLink = `git clone ${githubUrl}.git`;
    try {
      await navigator.clipboard.writeText(cloneLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  }, []);

  return {
    handleCopyCloneLink,
    copied,
    setCopied,
  };
}

/**
 * Custom hook for handling text truncation detection
 */
export function useTruncationDetection(description: string) {
  const [isTruncated, setIsTruncated] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (descriptionRef.current) {
        const element = descriptionRef.current;
        setIsTruncated(element.scrollHeight > element.clientHeight);
      }
    };

    checkTruncation();
    window.addEventListener("resize", checkTruncation);

    return () => window.removeEventListener("resize", checkTruncation);
  }, [description]);

  return {
    isTruncated,
    descriptionRef,
  };
}

/**
 * Utility to check if a project is featured
 */
export function isFeaturedProject(project: Project): boolean {
  return project.featured;
}

/**
 * Utility to get license badge variant classes
 */
export function getLicenseBadgeClasses(licenseType?: string): string {
  switch (licenseType) {
    case "mit":
      return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800";
    case "commercial":
      return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800";
    default:
      return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800";
  }
}

/**
 * Utility to get license emoji
 */
export function getLicenseEmoji(licenseType?: string): string {
  switch (licenseType) {
    case "mit":
      return "🔵";
    case "commercial":
      return "💼";
    default:
      return "🔓";
  }
}
