# GrowWell — Marketing Brief

Working strategy doc for launch + growth. Pair it with the `marketing` agent
(`.claude/agents/marketing.md`), which holds the positioning frameworks and the
honest-health-claims guardrail. Keep claims true — population estimates for
general guidance, never medical advice.

Product in one line: a **private, evidence-based child nutrition + growth tracker**
for parents — everything on-device, $9.99/mo with a 7-day free trial, iOS first.
Privacy is the wedge.

---

## A. App Store Optimization (ASO)

Current listing: **Name** `GrowWell: Child Nutrition` · **Subtitle** `Daily
nutrition & growth` · **Keywords** `toddler,nutrition,baby,child,kids,feeding,growth,percentile,meals,weaning,food,calories,diet,health`.

**Biggest fix — stop repeating the name/subtitle in the keyword field.** Apple
already indexes the name + subtitle as keywords, so `nutrition`, `child`, and
`growth` in the keyword field are wasted characters.

Revised keyword string (≤100 chars, no spaces, no repeats):
```
toddler,baby,kids,feeding,percentile,meals,weaning,food,calories,tracker,planner,pickyeater,infant,bmi,diet
```
Swaps in higher-intent terms: **tracker, planner, pickyeater, infant, bmi**.

Subtitle A/B candidates (test via custom product pages):
- `Daily nutrition & growth` (current)
- `Toddler food & growth tracker` (adds "toddler" + "tracker")
- `Private food & growth tracker` (leads with the wedge)

> **Validate before locking:** the set above is reasoned, not volume-checked. Run
> `toddler nutrition`, `baby food tracker`, `picky eater`, `child growth` through
> an ASO tool (AppTweak / Sensor Tower / Astro / Apple Search Ads suggestions) and
> keep the top terms by volume ÷ difficulty.

---

## B. Launch plan (solo dev, ranked, low/no-cost)

1. **Now → approval:** line up 5–10 real parent beta testers via the TestFlight
   public link; ask the happy ones to leave an App Store review **on launch day**
   (early ratings drive ranking).
2. **Launch day — Product Hunt** (post Tue–Thu, 12:01am PT). Lead with privacy:
   *"A child nutrition + growth tracker that keeps your kid's data 100% on your
   phone."* Have screenshots + a 30s demo ready.
3. **Parenting subreddits** — r/Parenting, r/toddlers, r/beyondthebump,
   r/NewParents. Post as a **maker**, follow each sub's self-promo rules, engage in
   comments. Never copy-paste spam.
4. **Niche newsletters / press** — privacy + parenting-tech writers. The no-tracking
   story *is* the hook.
5. **App Store "Featuring" nomination** — submit via Apple's featuring form; privacy
   + health/parenting is exactly what they spotlight.
6. **In-app ratings prompt** at a genuine moment (after a 3rd logged day, or first
   growth entry) to build review velocity.

---

## C. TikTok playbook

**Why it fits:** parenting content does ~120B views/year; #MomTok/#DadTok are among
the most engaged communities; 43% of millennial parents use TikTok and 72% say
social media influences their kids-product purchases. And an indie with zero
followers can hit the For You Page — the algorithm ranks the *video's*
watch-time/completion/shares over follower count.

**Mechanics (2026):**
- Hook in **3 seconds** or lose the FYP.
- Post **3–5×/week for 8+ weeks**; expect **60–90 days** to reliable traction.
  "Value bombs" (earn saves/shares) beat filler.
- **CTA inside the story**, not "download now": *"I figured out exactly what my
  toddler needs in a day — did it in this app in 15 seconds."*
- **Hybrid model:** when an organic video over-performs, boost *that proven winner*
  with a small Spark Ads budget. Don't pay to boost cold creative.
- **Partner with micro parent-creators**, not generic lifestyle influencers — trust
  is the whole game in the kids vertical.

**Five content pillars:**
1. **Privacy wedge** (strongest/most viral): *"Every kids app sells your child's
   data. I made one that never leaves your phone."*
2. **Honest "what a toddler/teen actually needs in a day"** — quick, educational.
3. **15-second app demos** — logging a day, the growth chart, the percentile read
   (framed as reassurance/screening, **not diagnosis**).
4. **Relatable parent pain** — picky eaters, weaning, "am I feeding them enough?"
   in the messy-real MomTok tone.
5. **Indie founder story** — "a parent building a private app for parents."

**GrowWell guardrails (non-negotiable):**
- **Demo with the example profiles** (Theo/Mia/etc.), never a real child's data —
  safe, and it literally demonstrates the privacy promise.
- **No fear-mongering, no medical claims.** Calm, helpful, honest. Every claim =
  "general guidance, talk to your paediatrician." Protects the brand and clears
  TikTok's health-misinfo enforcement.
- Bio link → App Store / landing page; use trending sounds with a parenting spin.

**First action:** film 3 videos this week — (1) the privacy hook, (2) "a full day of
toddler nutrition in 15 seconds" demo, (3) the founder "why I built this." Post,
see which gets the best 3-second retention, make 3 more in that vein.

---

## Sources
- [stackmatix — TikTok app user acquisition](https://www.stackmatix.com/blog/tiktok-advertising-apps-user-acquisition)
- [SEM Nexus — 2026 app growth playbook](https://semnexus.com/tiktok-organic-and-paid-a-2026-app-growth-playbook)
- [12AM Agency — organic TikTok marketing](https://12amagency.com/blog/what-is-tiktok-organic-marketing/)
- [MomentIQ — baby & kids brands on TikTok](https://bemomentiq.com/blog/how-baby-kids-brands-crush-it-tiktok-shop-4-explosive-growth)
- [TikTok for Business — moms of TikTok](https://ads.tiktok.com/business/en-SG/blog/moms-of-tiktok)
