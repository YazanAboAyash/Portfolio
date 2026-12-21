# Findings

Bugs and ideas noticed while working on something else. Not fixed yet.

## Accessibility (found 2026-12-21, `tests/e2e/accessibility.spec.ts` fails on every page, also on the live site)

- Footer: `text-muted-foreground` on `bg-surface` has a contrast of 4.34 (needs 4.5), e.g. the
  "Yazan Abo-Ayash · Full-Stack Developer & AI Engineer" line in `components/footer/Footer.tsx`.
- Navbar: the search button and the language button have an `aria-label` that does not contain
  their visible text ("Search", "EN"), which axe reports as `label-content-name-mismatch`.
  Same for the hero's "Focused on" button.
- Feedback form: axe reports a contrast of 1.46 on the selected topic toggle
  (`has-checked:bg-primary` label in `components/feedback/FeedbackForm.tsx`). It looks fine by
  eye, so check whether axe misreads the `has-checked` colours before changing anything.
- Privacy page: the contents list uses `text-muted-foreground/50` on `bg-surface`.

## Layout

- `/projects`: a visitor reported the filter buttons wrapping onto three lines on a phone.

## Privacy and legal (owner decisions)

- No fixed retention period for stored chat logs and rejected feedback; deletion is manual.
- The contact mailbox runs through Squarespace forwarding to a private Gmail account, without
  a data processing agreement.

## SEO

- Crawlers send no locale cookie and get the German version, so the other four languages are
  not indexed. Fixing that needs locale URLs.
