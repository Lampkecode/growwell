# Design notes — "Garden after dark" (Spotify/Discord)

Running log of redesign passes so future sessions don't repeat themselves.

## Tokens (lib/theme.ts)
Deep green-ink bg #0B1711 · coral #F4572E (the one spark) · mint #34D199 (data).
Bricolage Grotesque display, Hanken body. Layered surfaces, not shadows.

## Done
- Home + Child Hub: gradient "now playing" heroes, Growth Line signature, child-as-content tiles.
- **Bottom tab bar (ChildNavBar):** active-aware (usePathname), Discord-style pill behind the
  active icon + filled Ionicon, coral spark on active, muted outline on the rest. Persisted on
  the spokes Hub/Log/Meals/Growth. Kept OFF shopping (it owns the bottom with its own add-item
  toolbar) and the edit form. On log-food the keyboard just covers the bar (standard) — added it
  there so the bar doesn't vanish on the most-tapped tab. Shop is the one tab whose screen has no
  bar; acceptable since shopping is a deep, toolbar-owning screen.

## Done (later iteration pass)
- **Learn:** Spotify "browse" — coloured topic icon chips + per-article round source avatars
  (NHS/CDC/AAP/WHO/NIH/USDA), so authority reads at a glance.
- **Compare:** child columns lead with their stable identity avatar (matches Home/Hub); data
  rows zebra-stripe instead of hairline rules.
- **Home empty state:** verdant gradient hero ("Let's get started") + coral pill primary CTA;
  example profiles demoted to quiet secondary; welcome card now only after a child exists.
- **Paywall:** full-bleed gradient hero (Bricolage "Premium"), benefit icons in mint chips,
  coral pill CTA with glow.

- **Home "Growing well" hero (honesty fix):** was sorting children ascending by percentile, so
  the signature line *always* rose (meaningless x-axis, implied a sibling trend). Now: a single
  child shows their **real weight-for-age trajectory over time** (connected line); multiple kids
  (or one without ≥2 measurements) show **standing dots ordered by age** with the connecting line
  off, read against a dashed **50th-percentile** reference. `GrowthCurveHero` gained `connect`,
  `referenceY`, `referenceLabel` props. Caption now states what the plot actually shows.

- **"Growing well" hero is now interactive:** `GrowthCurveHero` gained `interactive` +
  `onNodePress` props — enlarged transparent SVG hit-circles select a dot (it lifts/glows), a
  card callout appears (child name+percentile+trend, or a reading's month+percentile), and
  tapping it deep-links to `/growth/[childId]`. Tap-away `<Rect>` clears it. Pattern mirrors
  `GrowthLineChart`. Wired on Home (`buildHero`/`trajectoryNodes`) and the child hub.

### Recurring motif
Rounded chip/cover block behind icons (Home explore, Learn topics, Paywall benefits) +
identity avatars (Compare, Hub, ChildCard). Coral pill = the one primary CTA per screen.

## Deliberately skipped (blind-build risk)
- Full expo-router Tabs route group (real persistent tabs) — needs a (child)/[id] refactor.
- Bottom bar on text-entry screens (keyboard overlap) and shopping (has its own action bar).
- Per-pixel contrast on coral/mint fills — never seen on device.
