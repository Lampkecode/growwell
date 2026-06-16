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

## Deliberately skipped (blind-build risk)
- Full expo-router Tabs route group (real persistent tabs) — needs a (child)/[id] refactor.
- Bottom bar on text-entry screens (keyboard overlap) and shopping (has its own action bar).
- Per-pixel contrast on coral/mint fills — never seen on device.
