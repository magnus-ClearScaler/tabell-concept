# Tabell Communications: website concept (unsolicited pitch)

Static site: open `index.html` (or `python3 -m http.server` in this folder).

- Built from tabell.com's own copy and images (downloaded 2026-12-02, raw pages in `_source/`).
- tabellcommunications.com does not resolve: it expired 2026-09-26 and is in its redemption period. Their live site is tabell.com.
- `assets/pages/` = single pages cropped from the sponsor spreads (crop 323x423 at x=24/347, y=19).
- Two fonts (Newsreader + Schibsted Grotesk), one accent, opaque nav, no numbered labels, no marquee or counters.
- Motion, all in `app.js`: hero stack (pointer + scroll), the book (pinned and turned by scroll on desktop, tap or drag on phones),
  industry list driving a spread, and the company name printing on the cover as it is typed. Reduced motion turns the scroll effects off.
- The spreads are sponsors' ads from Tabell publications, so never caption them as pages Tabell wrote.
- `_v1/` = first, flashier version (Fraunces, CMYK hero, marquees), kept for comparison.
- Form opens a pre-filled email to info@tabell.com (no backend).
