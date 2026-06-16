# GrowWell marketing + legal site

A small static site (no build step) that doubles as the public host for the
Privacy Policy and Terms — covering go-to-market **#20** (landing page) and the
hosting half of **#6** (legal URLs).

```
site/
  index.html     Landing page (value prop, features, privacy, download CTA)
  privacy.html   Privacy Policy  → growwell.app/privacy
  terms.html     Terms of Use    → growwell.app/terms
  styles.css     Shared "Garden after dark" theme
```

## Before publishing — fill these in
1. **Legal placeholders** in `privacy.html` and `terms.html`:
   `[DATE]`, `[DEVELOPER LEGAL NAME]`, and `[JURISDICTION]` (terms only). These are
   the same fields still open in `docs/PRIVACY_POLICY.md` / `docs/TERMS.md`.
2. **App Store link** in `index.html` — replace the two `href="#"` download
   buttons with the real App Store URL once the app is live.
3. **Support mailbox** — the pages link to `growwell.app.help@gmail.com`; make sure that
   inbox exists (go-to-market #18).

## Hosting (pick one — all free for a static site)
- **Netlify / Cloudflare Pages / Vercel** — drag-drop the `site/` folder or point
  it at this repo's `site/` directory, then add your `growwell.app` domain. These
  serve `privacy.html` at `/privacy` and `terms.html` at `/terms` automatically
  (pretty URLs), which matches `lib/legal.ts`.
- **GitHub Pages** — serve from `/site`. Note Pages serves the files at
  `/privacy.html` and `/terms.html`; either enable a redirect or set the two URLs
  in `lib/legal.ts` to the `.html` form.

After it's live, confirm `https://growwell.app/privacy` and `/terms` both load,
then make sure those exact URLs are the ones in `lib/legal.ts` (the paywall and
Settings link to them).

## Notes
- No tracking/analytics on the site either — keep it consistent with the app's
  privacy stance.
- Fonts load from Google Fonts (Bricolage Grotesque + Inter); if you'd rather not
  call out to Google, self-host the two font files and update the `<link>` tags.
