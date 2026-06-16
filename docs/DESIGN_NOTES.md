# Design notes — "Garden after dark" (Spotify/Discord)

Running log of redesign passes so future sessions don't repeat themselves.

## Tokens (lib/theme.ts)
Deep green-ink bg #0B1711 · coral #F4572E (the one spark) · mint #34D199 (data).
Bricolage Grotesque display, Hanken body. Layered surfaces, not shadows.

## Done
- Home + Child Hub: gradient "now playing" heroes, Growth Line signature, child-as-content tiles.
- **Bottom tab bar (ChildNavBar):** active-aware (usePathname), Discord-style pill behind the
  active icon + filled Ionicon, coral spark on active, muted outline on the rest. Persisted on
  the browse spokes (Hub/Meals/Growth). Kept OFF the data-entry screens (log-food, shopping,
  edit) so it never fights the keyboard / their own action bars — still reachable via Log/Shop tabs.

## Deliberately skipped (blind-build risk)
- Full expo-router Tabs route group (real persistent tabs) — needs a (child)/[id] refactor.
- Bottom bar on text-entry screens (keyboard overlap) and shopping (has its own action bar).
- Per-pixel contrast on coral/mint fills — never seen on device.
