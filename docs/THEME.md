# GrowWell color system — "Verdant & Coral"

A signature two-color identity. The way Discord owns Blurple, Strava owns orange,
and Spotify owns its green, GrowWell owns a **near-complementary duo**:

| Role | Name | Hex | Hue | Meaning |
|------|------|-----|-----|---------|
| Primary | **Verdant** | `#0F8257` | ~152° | "Grow" — health, vitality, nature, "go" |
| Spark | **Coral** | `#E85530` | ~12° | "Well" — warmth, care, appetite, energy |

The two sit **~140° apart** on the color wheel — a split/near-complement that
delivers maximum vibrancy without the optical buzz of a true 180° opposite.

## Why this is ownable

Health and nutrition apps almost all reach for **green + teal** or **green + blue**
— cool, clinical, interchangeable. GrowWell deliberately pairs a trustworthy green
with a **warm coral**. Warm tones are associated with appetite and human warmth,
which fits a family food app far better than another sterile teal. The exact tones
were hand-tuned (not pulled from a stock palette), and the *pairing* is the brand —
most apps commit to a single color; the duo is the differentiator.

## Color theory in practice — the 60-30-10 rule

- **60% Verdant** — the calm, dominant brand color: headers, primary buttons, icons.
- **30% neutrals** — Verdant-tinted greys (see below) so the UI reads as one family.
- **10% Coral** — the high-energy spark, used for the **single most important action**
  on a screen. Today that's the **＋ FAB**. Use it sparingly — its power comes from
  scarcity. Don't make two coral things compete on one screen.

## Neutrals carry a green undertone

Greys are low-saturation greens (hue ~156°) rather than pure grey, so they feel
part of the Verdant family instead of a separate cool-grey system. `text` is a
near-black green-charcoal; `border`/`bg` are barely-there green washes.

## Accessibility (WCAG)

Every text/control pairing clears **AA**. Key measured ratios:

| Pairing | Ratio | Verdict |
|---------|-------|---------|
| white on `primary` `#0F8257` | 4.83:1 | AA (normal text) ✓ |
| white on `pop` `#E85530` | 3.64:1 | AA **large/bold only** — never small body text |
| `textMuted` on `bg` | ~5.1:1 | AA (normal) ✓ |
| `text` on `bg` | ~13:1 | AAA ✓ |

> **Rule:** Coral is for large/bold elements (FAB label, badges with dark text).
> For small coral text, use it on a light surface, not white-on-coral.

## Tokens

All values live in [lib/theme.ts](../lib/theme.ts) (`colors`, `chartPalette`,
`brandGradient`, `shadow`, `fabShadow`, `avatarColors`). Always reference tokens —
never hardcode hex in screens.

**Brand** — `primary` `#0F8257`, `primaryStrong` `#0F5C38`, `primarySoft` `#D6F2E4`,
`primarySofter` `#ECF9F2`, `pop` `#E85530`, `popSoft` `#FDE8E3`, `accent` `#2FB179`
(positive/secondary green).

**Surfaces** — `bg` `#F8FBF9`, `surface` `#FFFFFF`, `surfaceAlt` `#EDF7F2`.

**Ink & neutrals** — `text` `#182E26`, `textMuted` `#58746A`, `textFaint` `#88A39A`,
`placeholder` `#A7BCB2`, `border` `#DCEBE4`, `borderStrong` `#C5DDD3`.

**Semantic** — `success` `#1A9E5C` / `successSoft` `#DCF4E7`, `warn` `#E0922B` /
`warnSoft` `#FBEEDA`, `danger` `#E23C36` / `dangerSoft` `#FDE9E8`, `info` `#2F80D6` /
`infoSoft` `#E3EEFB`.

**Data viz** — `chartPalette`: Verdant, Coral, Blue, Amber, Violet, Teal — ordered
for maximum adjacent-hue separation so series stay distinguishable.

**Avatars** — `avatarColors(name)` maps a child's name to a stable soft-bg + bold-fg
pair from an 8-hue set spanning the wheel.

## Guidance

- New UI: pull from `colors.*`. If you need a hue that isn't there, add a token here
  rather than inlining a hex.
- Positive/"on track" states → `accent` or `success` (green), **not** coral.
- Reserve `pop` (coral) for the one hero action per screen.
- Charts/multi-series → consume `chartPalette` in order.
