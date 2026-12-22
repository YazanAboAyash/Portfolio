# Findings

Bugs and ideas noticed while working on something else. Not fixed yet.

## Accessibility

- Colour contrast is kept as designed (owner decision, 2026-12-22), so
  `tests/e2e/accessibility.spec.ts` still fails on `color-contrast` on most pages:
  light-mode `text-muted-foreground` is 4.34 on `bg-surface` and 3.76 on `bg-surface-2`
  (4.5 needed), and the faded `/50` and `/80` variants on `/privacy` are lower.

## Privacy and legal (owner decisions)

- No fixed retention period for stored chat logs and rejected feedback; deletion is manual.
- The contact mailbox runs through Squarespace forwarding to a private Gmail account, without
  a data processing agreement.

## SEO

- Crawlers send no locale cookie and get the German version, so the other four languages are
  not indexed. Fixing that needs locale URLs.
