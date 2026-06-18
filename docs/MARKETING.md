# GrowWell — Marketing Brief

Working strategy doc for launch + growth. Pair it with the `marketbot` agent
(`.claude/agents/marketbot.md`), which holds the positioning frameworks and the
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

---

## B2C marketing

The honest-health-claims guardrail and frameworks in `.claude/agents/marketbot.md` apply
throughout. This section is the consumer-marketing playbook for a $9.99/mo, 7-day-trial,
no-account iOS app run by one person. Frameworks are applied silently; named only where the
"why" matters.

### 1. The B2C funnel — and where to spend your scarce hours

The modern consumer-subscription funnel is **awareness → consideration → conversion →
retention → referral**. For GrowWell, the math says spend disproportionately on the back
half, because that's where the money and the leverage are.

Benchmarks that set the priorities (RevenueCat 2026; Adapty 2026):
- **Trial-to-paid** under a hard paywall: median **~10.7% at Day 35** (vs 2.1% freemium).
  Apps that show the paywall well and run trial reminders land **44–45%** for 5–9-day
  trials — i.e. the spread between mediocre and good conversion is *enormous*, and it's all
  inside your app, free to fix.
- **>80% of trial conversions are decided on Day 0**; **~84% of 3-day-trial cancellations
  happen Day 0–1**. The trial is won or lost in the first session, not on day 7.
- **Retention**: monthly plans bleed hard — barely **~10% of monthly payers reach year two**,
  and the **first renewal** carries 15–40% churn. Annual plans retain far better
  (top-quartile yearly plans keep **60–75%**).

What this means for GrowWell, ranked:
1. **Conversion (highest leverage).** A solo dev can move trial→paid from ~10% toward ~40%+
   with onboarding + paywall + trial-reminder work alone. This is the single best use of
   engineering time. *Most-aware/Product-aware copy lives here.*
2. **Retention.** Because there's no CRM to win people back, retention has to be *built into
   the product* (habit, genuine weekly value) and **packaged into the price** — see §3 and §5.
3. **Awareness** matters but is the slowest, noisiest lever for one person; pick *few*
   channels (§2), don't spray.
4. **Referral** is cheap and on-brand (the privacy stance is shareable) but only pays off
   once conversion + retention are solid — do it third, not first.

> Schwartz read: most prospects are **problem-aware** ("am I feeding them right? are they
> growing okay?") and don't know a private, evidence-based tool exists. So awareness assets
> lead with the *problem + the privacy reveal*; conversion assets (paywall) can be
> product-aware and concrete.

### 2. Channel mix — Bullseye, ranked for one person

Bullseye/Traction discipline: brainstorm every channel, **test three cheaply, then pour into
the one that moves the needle.** Ranked for a solo indie with ~$0 paid budget:

| Rank | Channel | Why it fits GrowWell | Effort/cost |
|---|---|---|---|
| 1 | **ASO** | ~60–65% of installs come from App Store search; a focused indie can outrank funded teams on long-tail terms (*toddler nutrition, baby food tracker, picky eater, child growth percentile*). Compounds, free, already half-built (§A). | Low $ / med time |
| 2 | **Organic TikTok / Reels** | Parenting content + privacy hook is built for the FYP; zero followers can still hit reach (see §C playbook). | $0 / high time |
| 3 | **Communities (Reddit/FB parent groups) + PR** | Problem-aware parents gather there; the no-tracking story is genuine news for privacy/parenting writers. Authentic maker posts, never spam. | $0 / med time |
| — | Influencer/creator | Powerful in the kids vertical *but* trust-sensitive — use **micro parent-creators**, later, once you have reviews to point to. | $$ |
| — | Referral | On-brand, cheap; build after conversion/retention work (§4). | $0 |
| — | Paid UA | Skip at launch; only "boost a proven organic winner" (Spark Ads) once ASO/TikTok prove the message. | $$$ |

**The three to test first:** ASO, organic TikTok, communities/PR. Kill whichever two are
flat after ~8–12 weeks (ASO needs that long to compound) and pour time into the winner.

### 3. Trial→paid + retention tactics (the conversion engine)

Because Day 0 decides most trials, the goal is **fast time-to-first-value**, then a
**well-placed paywall**, then **honest trial-end reminders** — all shippable solo:

**Onboarding (win Day 0):**
- First-run **"Add example profiles" (Theo/Mia)** already lets a parent see the whole product
  — targets, a growth chart, a logged day — in one tap. Make *that the literal first thing*,
  so value lands before the paywall. (Also demonstrates privacy: it's fake data.)
- Drive one **aha in under a minute**: "here's exactly what a [child's age] needs in a day."
  That `practical-value` payload is both the onboarding hook and the most shareable asset.

**Paywall (hard paywall is right here):**
- Keep the hard paywall (8x higher RPI than freemium at day 60; comparable retention). Show
  it *after* the example-profile aha, not before.
- On the paywall, **lead with trust before price** (§5): star rating + count, CDC/WHO/DRI
  authority line, "no account, nothing leaves your phone." Then the price.
- **Offer an annual option alongside monthly.** Annual retains far better (top-quartile
  60–75% vs ~10% of monthlies reaching year 2) and front-loads cash. A clear
  "$9.99/mo or $XX/yr (save N%)" toggle is the single highest-ROI packaging change.

**Trial reminders without a server (§4):** schedule **local notifications** at trial start,
mid-trial, and ~24h before charge — honest, not manipulative: *"Your free trial ends
tomorrow. Cancel anytime in Settings; no charge if you cancel first."* Transparency here
*raises* trust-category conversion and heads off angry "surprise charge" 1-star reviews.

**Retention built into the product (no CRM to lean on):** a healthy weekly habit — log a day,
check the growth trend, plan next week's meals → shopping list. Hooked-with-ethics-cap:
gentle, parent-serving reminders and streaks that *help*, **never** anxiety or
"is your child malnourished?" pressure. If a tactic only works by making a parent feel worse,
don't ship it.

### 4. Retention & referral with **no backend** — the privacy constraint as the feature

Standard B2C lifecycle (server email/push, behavioral retargeting) is impossible here. That's
fine — reframe it: **"We can't email you because we don't know who you are. Nothing leaves
your phone. That's the point."** Concrete no-server playbook:

- **Local notifications = your entire lifecycle channel.** Already in the app (water, vit D,
  weigh-in, meals). Add: trial-end reminder (§3), a gentle weekly "plan next week" nudge, and
  a monthly weigh-in prompt. These are scheduled on-device — no APNs, no server, no data
  leaving the phone.
- **In-app prompts at genuine moments** stand in for lifecycle email: the **ratings prompt**
  after the 3rd logged day or first growth entry (builds review velocity → ASO + social
  proof), and a **referral prompt** after a parent hits a real win.
- **App Store mechanisms** are your CRM substitute: ratings/reviews (ranking + proof),
  **What's New** notes (re-engage existing users on update), **promotional text** (updatable
  any time without review), and **subscription-management** deep links for honest churn UX.
- **Referral without tracking:** there's no referral *code* infrastructure, so make sharing
  **content, not codes.** A one-tap **"share what a [age] needs in a day"** card (no child
  data, just the educational target) → recipient sees value, finds the app via ASO. This is
  STEPPS in action: social currency (sharer looks caring/smart), practical value, public.
- **Community as owned audience:** since you can't own an email list, a small **subreddit / a
  "build-in-public" account** is the closest thing to a list you can own without collecting
  anyone's data.

> Positioning frame (Dunford): GrowWell is the **private, evidence-based alternative to
> data-hungry tracking apps.** The no-account limitation *is* the differentiator — every
> "missing" CRM feature is a privacy promise kept. Lead with it.

### 5. Pricing, packaging & trust signals for a health/parenting buyer

Trust outweighs everything in the kids vertical (Cialdini: proof + authority). What moves a
parent, honestly:

- **Show proof before price** on the paywall: "**4.x from N reviews**" framing makes $9.99
  read as reasonable. Aim for authentic **4.2–4.5**; a lone **5.0 with few reviews reads
  fake** and *lowers* trust — so prioritize *review volume* (the in-app prompt) over chasing
  perfection.
- **Authority is GrowWell's moat** — surface **CDC / WHO / National Academies DRI / Dietary
  Guidelines** sourcing right on the paywall and screenshots. It's true, it's rare in this
  category, and it's the credibility no competitor can fake. Pair every strong number with
  "general guidance — consult your paediatrician."
- **Packaging:** add an **annual plan** beside the monthly (retention + cash, §3). Keep the
  **Small Business Program** 15% rate. Resist discounting the *monthly* — it attracts churn;
  if you discount, discount the *annual* to pull people onto the stickier plan.
- **Cancel-anytime clarity is a conversion tactic, not fine print.** State plainly on the
  paywall and in the trial-end notification: *"7 days free. $9.99/mo after. Cancel anytime in
  Settings — cancel before day 7 and you're never charged."* Transparency lifted conversions
  ~50% in trust-sensitive categories and prevents refund/1-star blowback. There's no true
  "money-back guarantee" mechanism (Apple handles refunds), so don't claim one — the honest,
  stronger signal is the **7-day trial + cancel-anytime** itself.

### 6. Three honest campaign ideas (privacy + family nutrition)

1. **"It never leaves your phone."** (Privacy wedge — strongest, most shareable.) A short
   organic-TikTok + screenshot series: *"Most kids' apps quietly collect your child's data. I
   built one that has no account and no servers — everything stays on your phone."* Demo with
   the **example profiles** (proves the claim live). STEPPS: social currency + high-arousal
   (righteous concern) + story (parent building for parents). CTA inside the story, not
   "download now."
2. **"A full day, in 15 seconds."** (Practical-value engine — drives saves/shares + ASO.) A
   repeatable format: pick an age, show *exactly* what a child that age needs in a day and log
   it in the app in seconds. Each video is a shareable card and a long-tail ASO match
   (*toddler nutrition, teen nutrition*). Framed as **general guidance, talk to your
   paediatrician** — never diagnosis. Doubles as the in-app onboarding aha.
3. **"Reassurance, not alarm — reading a growth chart."** (Authority + empathy, anti-fear.)
   Calmly explain percentiles as **screening/reassurance, not a diagnosis**, on official
   CDC/WHO bands. Deliberately the *opposite* of fear-mongering competitors — that contrast
   *is* the brand. Lands the authority moat and the StoryBrand "guide" role (empathy +
   authority), and works as a landing-page SEO guide that pulls problem-aware search traffic
   to the download.

### Sources (B2C)
- [RevenueCat — subscription app trends & benchmarks 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026/)
- [RevenueCat — State of Subscription Apps 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
- [Adapty — free trial to paid conversion rates 2026](https://adapty.io/blog/trial-conversion-rates-for-in-app-subscriptions/)
- [Business of Apps — app subscription trial benchmarks 2026](https://www.businessofapps.com/data/app-subscription-trial-benchmarks/)
- [FoxData — solo developer's ASO edge](https://foxdata.com/en/blogs/solo-developer-crowded-store-how-to-find-your-edge-in-a-market-of-189-million-apps/)
- [Lite ASO — ASO for indie developers](https://liteaso.com/blog/aso-for-indie-developers)
- [App Growth Studio — app marketing 2026 indie devs guide](https://appgrowthstudio.com/app-marketing-2026-indie-devs-guide-tools/)
- [Audiorista — increase app retention with push notifications](https://www.audiorista.com/blog/how-to-increase-retention-with-push-notifications)
- [Airbridge — social proof for apps: where to place reviews & trust signals](https://www.airbridge.io/en/blog/social-proof-for-apps)
- [Crazy Egg — trust signals that boost conversion](https://www.crazyegg.com/blog/trust-signals/)

---

## Direct-response marketing

This section applies **direct-response (DR) discipline** to GrowWell's two real "sales pages":
the **App Store product page** and the **in-app paywall**. It builds on — and does not repeat —
the B2C funnel, channel mix, and trial→paid tactics already covered above; read those first.
DR's whole creed is *accountability*: every element earns its place by driving **one measurable
action**, and you can prove what works. Frameworks from `.claude/agents/marketbot.md` (Schwartz
awareness, Ogilvy directness, Cialdini proof/authority, StoryBrand guide) are applied throughout.

**The non-negotiable for this brand, stated up front:** classic DR leans on manufactured urgency,
scarcity, and fear. For a children's-health app that is **off-limits** — it breaks trust (the
brand) *and* App Store rules. This brief shows how to get DR's conversion lift the **honest** way:
specificity, real proof, genuine risk reversal, and clarity. See §5, which is the most important
part of this section.

### 1. DR fundamentals mapped onto GrowWell's surfaces

A DR sales page is a single argument with a single ask. The canonical structure —
**hook/promise → problem → mechanism → proof → offer → risk reversal → one CTA** — maps cleanly
onto both surfaces. GrowWell's **one measurable action is: start the free trial.** Nothing else
on either surface should compete with that ask.

**A coherence test, run it first (the single cheapest DR win).** Pull, in sequence: your strongest
ad/TikTok hook → the store listing's first line → the app's first onboarding screen → the paywall
headline → the CTA. Read them aloud as one story. Most apps fail this badly — four disconnected
messages — and lose the prospect at each seam. GrowWell's through-line is fixed:
*"Know exactly what your child needs — privately."* Make every surface a beat in that one story.

**The App Store product page (cold traffic, problem-aware):**

| DR element | Where it lives | GrowWell move |
|---|---|---|
| Hook / promise | App name + subtitle + first 2 description lines (the ~80% that does the work — Ogilvy) | Lead with the benefit + the wedge, not a feature list. The first 2 lines must work *collapsed* (before "more"). |
| Problem | First description paragraph | "Am I feeding them right? Are they growing okay?" — named in the parent's words. |
| Mechanism | "Targets you can trust" line | The differentiator a competitor can't fake: **on-device + CDC/WHO/DRI**. Schwartz: in a noisy category you win on *mechanism*, not louder claims. |
| Proof | Screenshots + ratings + authority sources | Real star rating/count; CDC/WHO bands visible *in* the screenshots; source names in copy. |
| Offer | "Subscription" line + screenshots | 7 days free, then $9.99/mo. |
| Risk reversal | Same line | "Cancel anytime before day 7 and you're never charged." (§3) |
| Single CTA | Apple's Get button | Don't dilute it — the listing's only job is the tap. |

**The in-app paywall (warm traffic, just saw value, decides in seconds):** this is the higher-leverage
surface because **>80% of trial conversions are decided on Day 0** and **~44% of purchases happen on
Day 0** (see B2C §1). Recommended top-to-bottom DR order, single screen, no scroll:

1. **Hook/promise** (headline) — the outcome, in the parent's words.
2. **Mechanism** (one line) — *why* it's trustworthy: on-device + official charts.
3. **Proof** (one strip) — star rating + count, CDC/WHO/DRI authority line.
4. **Offer** (price block) — 7 days free → $9.99/mo, **annual toggle beside it** (B2C §3/§5).
5. **Risk reversal** (one line, under the button) — cancel-anytime clarity (§3).
6. **Single CTA** — "Start my 7-day free trial." One button. No competing links above it.

> Note the structural reality from the 2026 data: **structural** tests (trial length, plan mix,
> placement) beat **copy-only** tests on revenue (~60% vs ~35% win rate). So treat the copy below as
> the *honest baseline that makes the structural levers legible* — then test the levers in §4.

### 2. Copy formulas + rewritten examples (Schwartz: problem-aware)

Most GrowWell prospects are **problem-aware** — they feel the worry but don't know a private,
evidence-based tool exists. So copy leads with the **problem and the privacy reveal**, not features.
Two workhorse formulas, plus the **one-reader / one-action** rule (write to a single parent; ask for
a single tap — never "explore our features").

- **PAS** (Problem → Agitate *gently* → Solution): best for cold/awareness assets.
- **AIDA** (Attention → Interest → Desire → Action): best for the paywall, where attention is already won.

**Example A — Paywall headline + subhead (AIDA, product-aware moment).**
- *Generic (avoid):* "Unlock GrowWell Premium. Get full access to all features."
- **GrowWell DR rewrite:**
  > **Know exactly what your child needs in a day.**
  > Targets from CDC, WHO and the National Academies — figured out for your child's age and weight.
  > Nothing leaves your phone. No account.
  >
  > **Start my 7-day free trial** · then $9.99/mo · cancel anytime before day 7 and you're never charged

  *Why:* benefit-first headline (Ogilvy); mechanism = specific real sources (authority, Cialdini);
  privacy reveal; single CTA with risk reversal inline. No hype, no exclamation marks.

**Example B — Store listing first two lines (PAS, problem-aware cold traffic).**
- *Generic (avoid):* "GrowWell is a nutrition and growth tracking app for children with many features."
- **GrowWell DR rewrite:**
  > **Wondering if your child is eating enough — and growing okay?**
  > GrowWell gives you their daily targets and growth percentiles from official CDC/WHO charts —
  > and keeps every bit of it on your phone. No account, no tracking.

  *Why:* opens on the parent's actual question (P), names the stakes lightly (A), resolves with the
  mechanism + wedge (S). Works collapsed, before the "more" fold.

**Example C — Paywall for the privacy-led prospect (StoryBrand guide voice).**
  > **A private place to know your child is on track.**
  > Daily nutrition targets and growth percentiles, on official charts — all on your device.
  > We can't email you or sell your data, because we never collect it. That's the point.
  >
  > **Start my 7-day free trial** · $9.99/mo after · cancel anytime in Settings

  *Why:* parent is the hero, GrowWell is the calm guide (empathy + authority); the "missing" CRM is
  reframed as the promise kept (Dunford positioning). One ask.

### 3. Risk reversal & the offer — the trial *is* the DR risk-reversal

In DR, the **risk reversal** is what makes a cold prospect act: it moves the risk from buyer to
seller. GrowWell already has a strong, *true* one — **7 days free + cancel anytime** — so the job is
to **present it honestly and prominently**, not to invent a stronger-sounding one.

- **Transparency is the risk-reverser, and it lifts conversion.** Stating plainly what happens when
  they tap — *"7 days free. $9.99/mo after. Cancel anytime in Settings — cancel before day 7 and
  you're never charged."* — removes the buyer's fear of a surprise charge. This *raises* conversion
  in trust-sensitive categories and pre-empts the angry "surprise charge" 1-star reviews that sink an
  indie's rating. Put it **directly under the CTA**, not in fine print.
- **What a guarantee can and can't be on the App Store.** Apple owns billing and refunds, so **you
  cannot offer or imply a "money-back guarantee."** Don't claim one — it's false and risks rejection.
  The honest, and actually *stronger*, signal is the **free trial + cancel-anytime** itself: the
  parent risks nothing because no money changes hands until day 7.
- **Honest, not a dark pattern.** The cynical read of "cancel anytime" is that it works only because
  cancelling is *just* hard enough to miss the date. GrowWell does the opposite on purpose: the
  **trial-end local notification** (~24h before charge, scheduled on-device — see B2C §3/§4) actively
  reminds the parent to cancel if it isn't for them. That looks like leaving money on the table; it
  is in fact the brand's whole trust proposition, and it converts better over the lifetime by killing
  refunds and 1-star reviews. (EU pre-billing-notification mandates already point this direction;
  doing it voluntarily is on-brand and future-proof.)
- **Offer structure (from B2C §5, in DR terms):** add an **annual plan beside monthly** on the
  paywall. Trial on the annual is the higher-LTV structure; the monthly is the low-commitment entry.
  Present price as the *last* element, after proof — proof reframes $9.99 as reasonable.

### 4. Measurability & testing — DR is accountable, with **no in-app analytics**

DR's defining virtue is that it's *measured*. GrowWell collects nothing in-app (no SDK, no events —
that's the privacy promise), so **all testing runs through App Store Connect's own metrics and
Custom Product Pages (CPPs)** — never an in-app tracker. This is a real constraint, not a blocker.

**What you *can* measure, server-free:**
- **App Store Connect** now exposes 100+ metrics per page: impressions, product-page views,
  conversion rate (view→download), and — critically for the offer — **trial starts and
  trial→paid conversions** via the **Subscriptions** reports. Trial-start rate and trial→paid are
  your two North-Star DR numbers, and Apple reports both *without you collecting anything*.
- **Product Page Optimization (PPO):** A/B test your **default** page (icon, screenshots, preview) —
  up to 3 treatments vs. control, up to 90 days, Apple splits traffic and reports the winner.
- **Custom Product Pages (CPPs):** up to **70 pages**, each a unique URL, now organically searchable.
  Apple cites a ~156% conversion lift sending traffic to a *matched* CPP vs. the default. Point each
  acquisition angle at its own CPP whose screenshots/first line **match the creative** (privacy hook →
  privacy CPP; "what a toddler needs in a day" → nutrition CPP).

**What to test, in priority order (structural beats cosmetic — 2026 data):**
1. **Paywall trial structure** — 7-day vs. shorter; trial-on-annual vs. trial-on-both. *Highest-value
   lever.* You can ship paywall variants in app builds and read the delta in Subscriptions reports.
2. **Plan mix / packaging** — monthly-only vs. monthly + annual toggle.
3. **CPP screenshot story** — privacy-led first screen vs. nutrition-benefit-led first screen.
4. **Listing hook (PPO)** — subtitle and first-line variants (the §A subtitle candidates).
5. **Copy-only paywall tweaks** — lowest win rate; do these last, and only one change at a time.

**Measure:** product-page conversion rate (listing), **trial-start rate** (the paywall's job),
**trial→paid at day 7 and day 35** (the offer's job), and your **App Store rating/volume** (proof
that feeds back into the top of the funnel). One variable per test; let CPP/PPO tests run their full
window before calling them — App Store traffic is noisy at indie volume.

### 5. The ethics line — DR's directness, *honestly* (the part that protects the brand)

Classic DR's urgency/scarcity/fear toolkit is **banned here** — by the brand, and increasingly by
Apple and consumer regulators. For a children's-health app, a manipulative tactic that nudges
conversion 2% today will cost you the rating, the App Store relationship, and the trust that *is* the
moat. Hard rules:

**Never ship, in any surface:**
- **No fake countdowns or "offer ends in 10:00" timers.** Apple penalizes deceptive/remotely-toggled
  urgency; regulators (e.g. the Dutch ACM) explicitly ban timers that reset or where the offer
  persists after they expire. A timer is only honest if the offer *truly* disappears — GrowWell's
  doesn't, so there is no timer.
- **No fake scarcity** ("only 3 spots left," "limited beta"). Untrue, and off-brand.
- **No fear hooks.** Never "Is your child malnourished?", never implied diagnosis, never anxiety as a
  lever. This violates the honest-health-claims guardrail *and* App Store health-claim review. Calm
  reassurance is the brand; fear is the competitor's tell.
- **No invented testimonials, stats, ratings, or endorsements.** A lone fake 5.0 reads fake anyway
  and *lowers* trust; real 4.2–4.5 with volume outperforms it.
- **No "money-back guarantee"** (you can't honor it — Apple owns refunds; see §3).

**Get the same lift, honestly — the swap table:**

| Manipulative DR lever | Honest GrowWell substitute (same psychological job) |
|---|---|
| Fake urgency / countdown | **Genuine relevance now** — "your child's targets change as they grow; check this month's." True, recurring, no fake clock. |
| Fake scarcity | **Specificity** — exact numbers, exact sources ("CDC, WHO, National Academies"). Concrete *is* persuasive (Ogilvy). |
| Fear ("malnourished?!") | **Reassurance framing** — "know they're on track," percentiles as *screening, not diagnosis*. The calm contrast is the differentiator. |
| Invented social proof | **Real proof** — authentic rating + count, real parent reviews, CDC/WHO authority you actually use. |
| Pressure / dark-pattern cancel | **Risk reversal done right** — visible cancel-anytime + a trial-end reminder that helps them leave (§3). |

The throughline: DR's *power* comes from **directness, specificity, real proof, and genuine risk
reversal** — every one of which GrowWell can deploy truthfully. The *manipulation* (fake urgency,
scarcity, fear) is the discardable part. Keep the engine, drop the dark patterns. For this brand,
honesty isn't the compliance tax on conversion — given Cialdini's proof+authority dominance in the
kids vertical, it **is** the conversion strategy.

### Sources (DR)
- [Rob Palmer — The 2026 State of Direct-Response Copywriting](https://robpalmer.com/blog/state-of-direct-response-copywriting-2026)
- [Jeremy Mac — Direct-Response Copywriting Blueprint (2026)](https://www.jeremymac.com/blogs/news/the-ultimate-guide-to-direct-response-copywriting-write-copy-that-sells)
- [Mailchimp — Direct-response copywriting tips for higher conversions](https://mailchimp.com/resources/direct-response-copywriting/)
- [Adapty — What a high-performing paywall looks like in 2026](https://adapty.io/blog/high-performing-paywall-2026/)
- [RevenueCat — 5 overlooked paywall improvements that drive conversions](https://www.revenuecat.com/blog/growth/paywall-conversion-boosters/)
- [neoads — 2.1% vs 10.7%: the paywall data that changes the strategy](https://neoads.substack.com/p/hard-paywalls-convert-less-but-earn)
- [Purchasely — Paywall copywriting dos and don'ts](https://www.purchasely.com/blog/paywall-copywriting-dos-and-donts)
- [Apple Developer — Product Page Optimization](https://developer.apple.com/app-store/product-page-optimization/)
- [Adapty — App Store Custom Product Pages: guide for 2026](https://adapty.io/blog/custom-product-pages-app-store/)
- [AppTweak — Step-by-step guide to Custom Product Pages in 2026](https://www.apptweak.com/en/aso-blog/guide-to-custom-product-pages-cpp)
- [RespectASO — Custom Product Pages in 2026: 70 pages, keywords, limits](https://respectaso.com/blog/custom-product-pages-app-store-guide-2026/)
- [SEM Nexus — App Store A/B testing: a decision framework for what to test first](https://semnexus.com/app-store-ab-testing-a-decision-framework-for-what-to-test-first)
- [Apple Developer — App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Adapty — App Store Review Guidelines 2026 checklist](https://adapty.io/blog/how-to-pass-app-store-review/)
- [Follo Agency — Ethical & effective strategies after the countdown-timer ban](https://folloagency.com/insights/news/ethical-and-effective-strategies-after-countdown-timer-ban)
- [Highly Persuasive — How high-trust brands use risk reversal](https://www.highlypersuasive.com/how-high-trust-brands-use-risk-reversal/)
- [NordicCopy — Risk reversals in copywriting](https://nordiccopy.com/risk-reversals-in-copywriting/)
- [Subtracker — The free-trial trap: why "cancel anytime" can mislead](https://subtracker.com.au/blog/free-trial-trap)

---

## Short-form hooks (first 3 seconds)

This goes **deep on the hook** — the first frame and first ~3 seconds of a short-form video.
It builds on the **TikTok playbook (§C)** and does **not** repeat it: cadence (3–5×/week,
60–90 days), the hybrid organic→Spark-Ads model, and the **five content pillars** all live in
§C. Read that first. Here we assume those and answer one question: *how do you make a parent's
thumb stop in the first second?* Everything applies across **TikTok, Instagram Reels, and
YouTube Shorts** — the surfaces differ, the 3-second physics don't.

The honest-health-claims guardrail is absolute here. A scroll-stopping hook is easy to write
with fear ("is your kid malnourished?!"); we **never** do. GrowWell earns the stop with
**curiosity, specificity, the privacy angle, and relatable parent truth** instead — see the
hook library (§6) for lines that are honest *and* stop the scroll.

### 1. Why the first 3 seconds decide everything

The hook isn't part of the video; on a swipe-feed it **is** the video, because most viewers
never see the rest. The mechanics, with 2026 numbers:

- **~65% of viewers swipe before the 4th second**; the average viewer decides to stay or go in
  the **1–3 second window**. Thumb-stop ("hook") rate across platforms averages a brutal
  **25–35%** — i.e. two-thirds of people scroll past by default. The hook's only job is to beat
  that default.
- **Early retention is the algorithm's primary distribution signal.** A video holding ~80% at
  3 seconds gets pushed to *thousands* more people than one at ~30%. Videos with **>65% 3-second
  retention earn 4–7× more impressions** than ones that lose viewers immediately. This is *the*
  lever for an indie with zero followers: the platform ranks the **video's** early-retention,
  not your follower count (§C).
- **The metrics that matter, in order:**
  1. **3-second view rate / "hook rate" / intro retention** — % who make it past ~3s. The
     North-Star hook metric.
  2. **Average watch time** (Reels shows mainly this; TikTok and Shorts show more).
  3. **Completion / watch-through rate** — % reaching the end; the strongest single virality
     signal after the hook.
  4. **Retention-curve shape** — TikTok and Shorts plot a second-by-second curve. You want a
     **shallow, smooth decline** from a high start, not a **cliff in the first 3 seconds** (dead
     hook) and ideally a **bump >100% near the start** (people re-watching the hook).
- **What "good" looks like in 2026 (3-second retention):**

  | 3-sec retention | Verdict | Action |
  |---|---|---|
  | **< 50%** | Hook is failing | Full rewrite of first frame + first words |
  | **50–70%** | Functional, improvable | Faster on-screen text, stronger opening words, more motion |
  | **> 70%** | Strong hook | Stop touching the hook; fix mid-video pacing instead |

  Separately, **average watch time** benchmarks (TikTok 2026): **>50%** is solid for sub-30s
  videos, **>40%** for 30–60s, **>30%** for 60s+. Most GrowWell videos should be **short
  (15–30s)** so the bar is the higher one.
- **Hooks decay.** A format that hits 70% in month one often slides by weeks 6–8 as the
  algorithm exhausts your highest-propensity audience. Treat the hook library (§6) as a rotation
  to refresh, not a list to film once.

### 2. A taxonomy of hook types

A hook delivers three things in <3s: a **pattern interrupt** (earns attention), a **content
frame** (what this is about / who it's for), and a **payoff signal** (why staying is worth it).
The strongest hooks **stack two or more** of the types below in one breath.

| # | Hook type | Mechanism (the psychology) | When to use it for GrowWell |
|---|---|---|---|
| 1 | **Verbal hook** | First spoken words (10–14 words max) carry the promise | Default for founder + "what a [age] needs" pillars |
| 2 | **On-screen TEXT hook** | A bold caption the eye reads in frame 1, before audio loads or on mute | **Always present** — most feeds autoplay muted; the text *is* the hook for silent viewers |
| 3 | **Text + voice together** | **Dual-coding** — ear + eye reinforce the same promise; comprehension and retention both rise, and you win muted *and* unmuted viewers at once | The default GrowWell build: every hook gets a spoken line **and** a matching overlay |
| 4 | **Visual / motion pattern-interrupt** | Brain is wired for novelty; motion in frame 1 buys seconds for the message to land | A fast UI gesture, a fridge opening, a number animating onto screen |
| 5 | **Cold open** | Drop into the middle of the action — no intro, no setup — so the viewer leans in to orient | "Here's everything a 4-year-old needs in a day —" while already pointing at the screen |
| 6 | **Curiosity gap / open loop** | Opens a question the brain *needs* closed; you withhold the answer | "The one thing every kids app does that I refuse to —" |
| 7 | **Contrarian / bold claim** | Violates a held belief, creates productive friction | "You don't need to count every calorie your toddler eats. You need *these* five things." |
| 8 | **"POV"** | Relatable meme frame; instant self-recognition | "POV: it's 5pm, the fridge is open, and you have no idea what counts as dinner." |
| 9 | **Negativity-bias / "stop doing X"** | Loss aversion + negativity bias fire together; "what to avoid" out-pulls "what to do" in most A/B tests | "Stop trusting a free food-tracker with your kid's data." — *honest framing only, never a health scare* |
| 10 | **Number / specificity** | A concrete number reads as authentic and sets scope, lowering the watch-commitment ("5 things" = defined effort) | "**14 nutrients**. One toddler. Here's the whole day." (Ogilvy: specific beats clever) |
| 11 | **Callout / identity** | Names the exact viewer so the right parent feels spoken to | "If you're a parent of a toddler who lives on beige food —" |
| 12 | **Before / after** | Visual contrast promises a transformation/payoff up front | Messy guesswork → one clean daily-targets screen |
| 13 | **Result / proof-first** | Lead with the outcome before the how | "This is every meal my kid ate today, and exactly what it added up to." |
| 14 | **Question** | Opens an information gap aimed at a felt worry | "Ever wonder what a full day of *enough* actually looks like for a 6-year-old?" |

**Why text + voice together wins (call it out):** most feeds autoplay **muted**, so a talking-head
with no caption is invisible for the first crucial second. Put the promise **on screen by ~0.5s**
*and* say it — you capture silent scrollers via the text and unmuted viewers via the voice, and
dual-coding lifts retention for everyone. This is the single highest-ROI production habit.

### 3. Concrete hook formulas (fill-in-the-blank)

Templates, not finished lines — the GrowWell-specific finished lines are in §6. Pair every one
with an **on-screen text overlay** (often a tighter version of the spoken line).

1. **Specificity + scope:** "Here's *exactly* what a [age] needs in a day — all [N] of them."
2. **Callout + payoff:** "If you're a parent of a [child type], you need to see this."
3. **Contrarian:** "You don't need [common effortful thing]. You need [the real thing]."
4. **Negativity / stop-doing (honest):** "Stop [common mistake] — here's what to do instead."
5. **Curiosity gap / open loop:** "Every [category] app does *one* thing I'll never do. Here it is."
6. **POV:** "POV: [hyper-relatable parent moment], and you have no plan."
7. **Cold open / result-first:** "This is [concrete result] — and how long it actually took."
8. **Number tease:** "[N] things a [age] needs every day that aren't on any menu."
9. **Question → gap:** "Ever wonder what a full day of *enough* looks like for a [age]?"
10. **Before/after:** "I went from [messy before] to [clean after] in [short time]."
11. **Founder/identity (STEPPS story):** "I'm a parent who got tired of [problem], so I built [the fix]."
12. **Privacy wedge (GrowWell's signature):** "I made a kids app that has *no account* and *no servers*. Here's why."
13. **Reframe:** "[Thing parents fear/dread] isn't the problem. *[Real problem]* is."
14. **Demonstration tease:** "Watch me [do the valuable thing] in [N] seconds."

**Mechanics of a strong first frame (the production checklist):**
- **No slow build, no fade-from-black, no logo intro, no "Hey guys."** Every one is dead air
  that craters 3-second retention. Open *in* the action.
- **Motion in frame 1** — a hand, a gesture, a fridge door, a number animating. Static = scroll.
- **The first spoken words ARE the hook** — front-load the promise into the first 10–14 words;
  no throat-clearing ("So I wanted to talk about…").
- **Caption on screen by ~0.5s** — the overlay must be readable before the viewer decides, and
  must carry the hook **on mute**.
- **Don't bury the payoff.** If the interesting part is at 0:08, you've already lost. Lead with it.
- **Energy/clarity in delivery** — low-energy mumbling kills even a good line. (GrowWell's calm
  voice ≠ low energy — calm and *crisp*, with confident pacing.)

### 4. What KILLS a hook in the first 3 seconds

The reliable hook-killers (each one drops you below the 50% retention floor):

1. **Slow build / fade-in / logo intro** — dead air before the promise.
2. **"Hey guys, so today I want to talk about…"** — zero urgency, signals an ad/vlog, invites the swipe.
3. **Talking head with no on-screen text** — invisible to muted autoplay; the silent viewer gets nothing to read.
4. **Burying the payoff** — context/backstory first, the interesting bit at 0:08.
5. **A weak, static first frame** — no motion, no caption, nothing the eye snags on.
6. **Vague generality** — "tips for feeding your kids" promises nothing specific; specificity is what stops the scroll.
7. **(Brand-specific) reaching for fear** — "is your child malnourished?!" *would* stop scrolls, but it breaks the guardrail, draws TikTok health-misinfo enforcement, and burns the trust that is the moat. Off-limits.

### 5. How to test hooks cheaply

You have **no in-app analytics** (privacy promise), but the platforms hand you hook data for
free — you just read **native** analytics. The cheapest possible experiment:

- **Same body, different first 3 seconds.** Film one good video; cut **2–3 alternate openings**
  (e.g. text-hook vs. cold-open vs. question) onto the *same* footage. Post as separate videos a
  few days apart. The variable is the hook; the payoff is constant.
- **Read the right number per platform:**
  - **TikTok** — the **second-by-second retention curve** + watch-time %. Look at the height at
    ~3s and whether the curve **cliffs** early or declines smoothly; a >100% bump = hook re-watches.
  - **YouTube Shorts** — the **audience-retention graph** (same read: where's the early drop?).
  - **Instagram Reels** — mainly **average watch time** + plays/reach; less granular, so lean on
    relative watch-time across variants.
- **Score with the thresholds (§1):** <50% = rewrite the hook; 50–70% = tighten text/words/motion;
  >70% = keep it, move on to mid-video pacing.
- **Compare your last ~5 videos** for hook patterns that held attention; repeat the winners. **Test
  a fresh hook variant every 5–10 videos** (and remember hooks decay by weeks 6–8 — rotate §6).
- **Then feed §C's hybrid model:** once a hook+video clearly wins organically, *that* proven
  creative is the only thing worth boosting with Spark Ads — never cold creative.

### 6. GrowWell hook library — 12–15 ready-to-film lines

Organized by the **five pillars (§C)**. Each line = **[Spoken]** (the verbal hook, first words
out of your mouth) **+ [On-screen text]** (the overlay, readable by ~0.5s, carries the hook on
mute). All honest: curiosity / specificity / privacy / parent-truth — **no health fear, no
diagnosis, no medical claims.** Demo with the **example profiles (Theo/Mia)**, never a real child.

**Pillar 1 — Privacy wedge** (strongest / most shareable; STEPPS social currency)
1. **[Spoken]** "I built a kids app with no account and no servers. Let me show you why."
   **[On-screen]** `No account. No servers. On your phone only.`
2. **[Spoken]** "Most kids apps quietly send your child's data somewhere. This one literally can't."
   **[On-screen]** `It can't sell your kid's data — there's nowhere for it to go.`
3. **[Spoken]** "Stop handing your kid's info to a free tracker to find out what they need in a day."
   **[On-screen]** `Free tracker = your data is the price. Here's the other way.`
   *(negativity-bias framing on the **data trade**, not the child's health — stays honest.)*

**Pillar 2 — "What a [age] actually needs in a day"** (practical-value bomb; saves/shares)
4. **[Spoken]** "Here's exactly what a four-year-old needs in a day — all fourteen of them."
   **[On-screen]** `A full day for a 4-year-old · 14 nutrients`
5. **[Spoken]** "Fourteen nutrients, one toddler, one screen. This is the whole day."
   **[On-screen]** `14 nutrients. The whole day. One screen.`
6. **[Spoken]** "Ever wonder what a full day of *enough* actually looks like for a six-year-old?"
   **[On-screen]** `What does "enough" look like for a 6-year-old?`
7. **[Spoken]** "It's not just calories. Here are the five things I actually track for my kid."
   **[On-screen]** `Not just calories — the 5 that actually matter`

**Pillar 3 — 15-second app demos** (cold open / demonstration tease; framed as reassurance, not diagnosis)
8. **[Spoken]** "Watch me log a whole day of toddler meals in fifteen seconds."
   **[On-screen]** `A full day of meals — logged in 15s`
9. **[Spoken]** "This is what reading a growth chart should feel like — calm, not scary."
   **[On-screen]** `Percentiles, explained calmly (not a diagnosis)`
10. **[Spoken]** "A week of dinners turned into a shopping list in one tap. Here's how."
    **[On-screen]** `One tap: a week of meals → a shopping list`

**Pillar 4 — Relatable parent pain** (POV / callout; messy-real tone)
11. **[Spoken]** "POV: it's 5pm, the fridge is open, and you have no idea what counts as dinner."
    **[On-screen]** `POV: 5pm. Fridge open. No plan.`
12. **[Spoken]** "If you're parenting a toddler who lives on beige food, this one's for you."
    **[On-screen]** `For the parent of a beige-food toddler 🫠`
13. **[Spoken]** "You don't have to count every calorie your kid eats. You just need these few things."
    **[On-screen]** `Stop counting everything. Track what matters.`

**Pillar 5 — Indie founder story** (STEPPS story; authority + identity)
14. **[Spoken]** "I'm a parent, not a startup. I got tired of data-hungry kids apps, so I made my own."
    **[On-screen]** `A parent built this. No investors. No tracking.`
15. **[Spoken]** "I used CDC and WHO charts to build the app I wished existed — and kept it all on your phone."
    **[On-screen]** `Built on CDC + WHO charts · stays on your phone`

> **Apply when filming:** **Schwartz** — most of these meet a *problem-aware* parent and reveal a
> *private, evidence-based* solution they didn't know existed (pillars 1, 2, 4); the demo/founder
> lines (3, 5) speak to the more product-aware. **Berger STEPPS** — privacy lines are social
> currency, the "needs in a day" lines are practical value, the founder line is the story.
> **Ogilvy** — the specific numbers (14 nutrients, 15 seconds, CDC/WHO) do the persuading; keep
> them concrete and true.

### Sources (hooks)
- [Go-Viral — The first 3 seconds: how to hook viewers on TikTok & Reels](https://www.go-viral.app/blog/hook-first-3-seconds/)
- [OpusClip — TikTok hook formulas that drive 3-second holds](https://www.opus.pro/blog/tiktok-hook-formulas)
- [OpusClip — The 5 TikTok hook types that actually go viral in 2026](https://www.opus.pro/blog/tiktok-hooks-that-go-viral-2026)
- [OpusClip — Instagram Reels hook formulas that drive 3-second holds](https://www.opus.pro/blog/instagram-reels-hook-formulas)
- [Teleprompter — Short-form video strategy: the complete 2026 guide](https://www.teleprompter.com/blog/short-form-video-strategy)
- [ALM Corp — Mastering Reels, TikTok & YouTube Shorts in 2026](https://almcorp.com/blog/short-form-video-mastery-tiktok-reels-youtube-shorts-2026/)
- [Conbersa — Best TikTok hooks that stop the scroll in 2026](https://www.conbersa.ai/learn/best-tiktok-hooks)
- [Selfstorming — TikTok video hooks guide (2026)](https://www.selfstorming.com/guides/social-media-hooks/tiktok-video-hooks)
- [PrePublish — What makes a YouTube hook? 8 types and 30 examples](https://prepublish.ai/blog/what-is-a-youtube-hook)
- [Captions — How to write a scroll-stopping opening](https://captions.ai/blog/video-hooks-how-to-write-a-scroll-stopping-opening)
- [Soar With Us — The science of hooks: using psychology to capture attention](https://www.soarwithus.co/blog/the-science-of-hooks-how-to-use-psychology-to-capture-your-audiences-attention)
- [Retensis — TikTok retention rate benchmarks 2026 by video length](https://retensis.com/blog/tiktok-retention-rate-benchmarks-2026)
- [Socialync — What is a good TikTok retention rate? (70% in 2026)](https://www.socialync.io/blog/tiktok-viral-retention-rate-2026)
- [ViralExplained — Understand retention on TikTok and Instagram](https://www.viralexplained.com/blog/understand-retention)
- [Prooflytics — Video advertising analytics: benchmarks for TikTok, YouTube, Meta](https://prooflytics.io/blog/video-advertising-analytics-benchmarks)
- [FlowShorts — YouTube analytics explained: every metric you need (2026)](https://flowshorts.app/blog/youtube-analytics)
- [Vexub — Do captions increase video engagement? Data says yes](https://vexub.com/blog/captions-increase-video-engagement)

---

## Marketing to moms (TikTok · Facebook · Instagram)

The buyer for GrowWell is overwhelmingly a **mom**. This section is about *her* —
where she actually is by platform and life stage, how each platform earns her
attention vs. her trust vs. her money, and how one person reaches her without a
budget or a burnout. It **builds on and does not repeat** the TikTok playbook (§C —
cadence, the five pillars, the hybrid organic→Spark-Ads model) or the hooks section
(first 3 seconds). Assume those; here we go deep on the *audience* and the
*platform differences*. The honest-health-claims guardrail in
`.claude/agents/marketbot.md` is absolute throughout — and with moms it is also the
single most important conversion lever (see §5).

### 1. Where moms actually are — by platform and life stage (2026)

Moms are not "on social media" — they're on **three different platforms doing three
different jobs**. The numbers (BSM Media *Marketing to the Modern Mom* survey, 584
US mothers, April 2026):

| Platform | Reach among moms | Daily job for her | Funnel role |
|---|---|---|---|
| **Facebook** | **81%** cite it top-3 destination; Facebook posts are the format moms engage most (**62%**) | Community, logistics, asking other moms, local groups | **Mid-funnel trust + retention/community** |
| **Instagram** | **78%** cite it top-3; Reels **56%**, Stories **52%**, static posts **35%** | Discovery → **saving & planning**; research before buying | **Mid-funnel trust → conversion** |
| **TikTok** | **~48%** are regular users; in-feed video **33%** | Entertainment + discovery; "did you know" | **Top-of-funnel discovery** |

The one line that should govern budget of *time*: **"Facebook owns attention,
Instagram owns conversion, TikTok owns discovery."** Instagram ranks **#1 for
purchase likelihood** (weighted 4.60), Facebook second (4.20), TikTok third (3.61).
And **70% of moms follow a "See → Save → Research → Buy later" path on Instagram**;
only **~5% buy on impulse**. Moms don't convert on the swipe — they *save*, leave,
research, and come back. That's the central behavioral fact this whole section is
built on, and it's why **saves/shares — not likes — are the metric that matters**
(§4).

**By life stage** (TikTok's own *Moms of TikTok* data) — this maps cleanly onto
GrowWell's 0–15 age span and tells you *which child age to feature in which video*:

- **Expecting / new moms** — **42% are first-time mothers**; hyper-anxious about
  "health and safety," lean hard on support networks and recommendations. *They are
  the most receptive to the privacy + evidence wedge* — they're researching
  obsessively and terrified of getting it wrong. Feature **infants/weaning, the
  WHO 0–24mo charts**.
- **Toddler moms** — **half are second-time mothers**; calmer, education-focused,
  want hands-on/practical. Feature **the "what a toddler needs in a day" bomb, picky
  eating, the planner**. This is GrowWell's sweet spot and highest-volume content.
- **School-age moms** — **76% have 2+ kids, 68% employed**; time-poor, want
  budget-friendly hacks, lunchbox/logistics. Feature **multi-child compare, the
  week→shopping-list flow, older-kid nutrition**.

> Schwartz read: the new-mom is the most *problem-aware and unaware-a-private-tool-
> exists* — lead her content with the worry + the privacy reveal. The school-age mom
> is more *time-aware* — lead her with the practical shortcut.

### 2. Platform-by-platform playbook

#### TikTok — discovery engine (top of funnel)
- **Mom culture:** #MomTok / #momsoftiktok — messy-real, confessional, humor about
  the hard parts. Polish reads as an ad and dies.
- **What wins:** the **practical-value bomb** ("here's a full day for a 4-year-old"),
  the **privacy "did you know,"** and the **founder story** — all from §C's pillars.
  Tone: a tired friend who figured something out, not a brand.
- **Funnel role:** **discovery only.** She finds you here; she will *not* buy here.
  Success = she saves it, or searches your name on Instagram. Don't measure TikTok by
  installs; measure it by reach + saves + "where can I get this" comments.
- **Do first:** the §C plan stands — film the 3 pillar videos, read 3-second
  retention, double down on the winner.

#### Instagram — the trust-to-conversion bridge (mid-funnel → conversion)
- **Mom culture:** momfluencers + micro-creators; **Reels for reach, carousels for
  saves, Stories for intimacy.** This is where a mom *researches* you after TikTok.
- **What wins:** **carousels** (the strongest engagement format in 2026 — 0.72%
  engagement, **+22% saves vs. single photos**) for "save-and-plan" content like *the
  14-nutrient day*; **Reels** (the same clips you cut for TikTok) for reach; **Stories**
  for the human/founder layer (behind-the-scenes, polls, "ask me anything about
  toddler nutrition"). Optimal mix ≈ **60–70% Reels / 20–30% carousels / <10% static.**
- **Funnel role:** **the bridge.** Discovery warms here into trust, and Instagram is
  where moms are most likely to actually buy. Your **bio link → App Store / landing**
  is the conversion path TikTok lacks.
- **Do first:** build **one save-bait carousel** — "A full day of nutrition for a
  [age], on official CDC/WHO guidance" (example profiles, never a real child). It's
  the most *saveable* asset GrowWell can make and doubles as the in-app aha.

#### Facebook — community & retention (mid-funnel trust, the long game)
- **Mom culture:** **Groups.** This is where moms ask "is my kid eating enough?" and
  trust the *answer from another mom* over any ad. Highest reach of the three, but the
  least ad-tolerant.
- **What wins:** **showing up as a helpful person**, not posting a link. Native
  text/photo posts that *answer the question being asked.* (See §3 — Groups have their
  own rules of engagement.)
- **Funnel role:** **trust + retention/community.** Closest thing to an owned audience
  a no-backend app can have. Slowest to pay off; deepest loyalty when it does.
- **Do first:** join 3–5 relevant Groups and **lurk for a week** before posting a
  single word (§3).

### 3. Facebook Groups — the rules of engagement (read before you post)

Groups are the richest vein of in-market moms *and* the fastest way to get banned and
torch the brand. The norm is brutal and explicit: parenting groups routinely auto-hold
or delete promotional phrases, restrict business mentions to a single weekly thread
(e.g. "Support Your Local Mama Gang, Wednesdays only"), and **ban for unsolicited
DMs**. And Facebook's ban is account-wide — get banned in one group and you can be
locked out of *all* of a founder's communities. For a solo founder whose whole moat is
trust, one spam flag is expensive.

**How to participate authentically — the "helpful mom-friend," ranked:**

1. **Lurk first (1 week minimum).** Read the pinned rules. Many parenting groups
   forbid *any* self-promo or app links outright — know that before you type.
2. **Be a person, value-first.** Answer nutrition/growth questions from genuine
   knowledge (you built an evidence-based app — you *are* qualified), with **no link,
   no app name.** Quality over volume: **2–5 helpful contributions a week**, spaced
   out, beats a daily drip that reads as farming.
3. **Earn the right to be asked.** The goal is for *someone else* to comment "what app
   is that?" — then you can answer factually. A recommendation pulled out of you
   converts; a recommendation you pushed gets you flagged.
4. **Only mention the app when a rule permits it** — in the designated promo thread,
   in answer to a direct "what do you use?", or with **explicit admin permission**.
   When in doubt, **message the admin first** and ask how they allow maker
   participation. Admins are the gatekeepers; befriend them, don't route around them.
5. **Never cold-DM members.** It's the single fastest path to a ban and reads as
   exactly the data-hungry behavior GrowWell positions *against*.

> The honest reframe: you are not "marketing in Groups." You are a knowledgeable parent
> being genuinely useful, and the app comes up the way any good tool comes up between
> friends. That posture *is* the brand (StoryBrand guide; Cialdini reciprocity + the
> word-of-mouth recommendation moms trust more than any ad). If a tactic would
> embarrass you if the admin screenshotted it, don't do it.

### 4. Instagram, deeper — saves & shares are the mom metric

Because moms **See → Save → Research → Buy later**, the signal that a piece of content
is *working on a mom* is not a like — it's a **save** (she's planning to act) or a
**DM share** (she's recommending you to another mom). In the 2026 algorithm these are
weighted far above likes: **DM shares are the #1 distribution signal, 3–5× a like**;
**100 likes matter less than 10 DM shares.** Optimize every asset for "would a mom save
or send this?"

- **Reels vs. carousels vs. Stories, for moms:**
  - **Reels** = reach/discovery (recycle the TikTok cuts). Gets ~36% more reach.
  - **Carousels** = **saves & planning** — the highest-engagement format and the one
    that matches mom planning behavior. Make the *practical-value bombs* carousels:
    "a full day for a [age]," "5 things that matter more than calories," "how to read a
    percentile calmly." Each slide is a reason to save.
  - **Stories** = trust/intimacy and **light retention** — founder face, polls
    ("what's your 5pm dinner panic?"), reshares of any mom who mentions you. This is
    your no-CRM community layer.
- **Micro-creator partnerships (parenting niche):** in the kids vertical, **trust is the
  whole transaction** — moms rely on UGC and peer recommendation over polished brand
  ads. So partner with **micro parent-creators** (real, small, relatable), not big
  lifestyle influencers, and **only once you have real reviews to point to** (§B2C). A
  micro-mom showing the example-profile demo in her own words outperforms any ad you
  could make — and you can often seed it for a free subscription + an honest brief
  rather than a five-figure fee. Brief them on the guardrail: **no health fear, no
  diagnosis, "general guidance — ask your paediatrician."**

### 5. What resonates with moms — and what backfires (the hard line)

The emotional reality of the 2026 mom is the **mental load**: **73% say they carry most
of the emotional/mental load at home**; **90%** feel expected to master parenting, home,
and personal goals "with a cheerful grin"; and US mothers reporting excellent mental
health fell from **38.4% (2016) to 25.8% (2023)**. The unspoken question under every
feeding/growth worry is **"am I doing enough?"** GrowWell's entire job, emotionally, is
to answer **"yes — and here's the calm proof,"** never to imply "no."

**What resonates (do):**
- **Lighten the load, don't add to it.** Position GrowWell as *one less thing to worry
  about* — "know they're on track in 15 seconds," not "here are 14 more things to track."
- **Judgment-free, real-not-polished.** Messy-real beats aspirational; performative
  perfection *alienates* and reads as an ad in 2026. Acknowledge the hard parts (the 5pm
  fridge panic, the beige-food toddler) — feeling *understood* is what builds trust.
- **Reassurance framing on everything growth-related.** Percentiles as **screening and
  reassurance, not a verdict.** Calm is the brand; calm is also the contrast that makes
  you stand out against fear-based competitors.
- **Trust & safety as the entire foundation.** Moms evaluate kids' products **risk-first**
  — safety, sourcing, pediatric guidance *before* price. GrowWell's **on-device privacy +
  CDC/WHO/DRI authority** is exactly the "verified safety + transparency" moms reward.
  Surface it relentlessly (Cialdini **authority + social proof**; STEPPS social currency
  — sharing GrowWell makes a mom look caring *and* smart about her kid's data).

**What backfires — the hard line (NEVER, in any post, on any platform):**
- **NO mom-guilt.** Never imply she's failing, falling behind, or "not doing enough."
- **NO fear about her child's health.** Never "is your child malnourished/stunted/
  behind?!" — it would stop the scroll, but it **breaks the honest-health-claims
  guardrail, triggers TikTok/Meta health-misinfo enforcement, and detonates the trust
  that is the moat.**
- **NO shaming, comparison-baiting, or "good moms do X."** Moms reject performative
  emotion and judgment instantly in 2026, and it's the exact opposite of the brand.
- **NO faked proof** — invented reviews, stats, or endorsements. A lone fake 5.0 reads
  fake and *lowers* trust; real 4.2–4.5 with volume wins (Cialdini, used honestly).

These aren't just ethics — for a mom audience in the kids vertical, the honest move *is*
the higher-converting move. Fear is the competitor's tell; calm reassurance is yours.

### 6. Film-once, post-three — a repurposing flow for one person

One person cannot run three native content engines. The fix is **modular capture →
platform-native finish**: shoot raw once, then *finish* (not re-export) each cut in
that platform's own editor so the algorithm reads it as native. **Never post with
another platform's watermark** — TikTok deprioritizes Instagram-stamped clips, and
all three platforms detect recycled signatures (watermarks, cropped ratios, reused
audio).

**The weekly one-person flow:**
1. **Capture raw, vertical, caption-free, no on-screen text baked in.** Shoot 9:16 with
   clean audio and *leave room* for each platform's caption UI. Capture in batches (film
   2–3 ideas in one sitting) to protect against burnout.
2. **TikTok first (the discovery cut).** It's your top-of-funnel; finish it here with
   TikTok's text tool + a trending parenting sound. This is your hook lab (§ hooks).
3. **Instagram Reel — re-finish, don't re-upload.** Download the *clean* (watermark-free)
   master, add the on-screen text **in Instagram's editor**, swap to a Reels-trending or
   licensed audio, rewrite the caption for IG's calmer tone + keyword SEO. Bio link does
   the converting.
4. **Instagram carousel (the save-bait sibling).** For your value bombs, also make a
   **static carousel** of the same content — this is the *highest-leverage* mom asset
   (saves/planning) and costs only a few exported frames + text.
5. **Facebook last — as a person, not a cross-post.** Don't dump the Reel into Groups.
   Instead, take the *idea* and post it as a **native helpful text/photo contribution**
   where it's allowed (your own Page, or a Group's rules permitting). Same insight,
   community-native form.
6. **One source of truth.** Keep raw clips + the written hook/caption variants in one
   folder/note so "film once" really means once. Batch beats daily; a sustainable
   3×/week you can hold for 8+ weeks beats a heroic week you can't repeat (§C).

> Net: **one shoot → a TikTok (discovery) + a Reel (reach) + a carousel (saves) + a
> Facebook contribution (trust).** Four mom touchpoints, one filming session, each
> respecting its platform's norm — which is exactly how you reach a mom who discovers on
> TikTok, researches on Instagram, and trusts on Facebook without burning out.

**Highest-leverage first action for the mom audience:** build the **save-bait Instagram
carousel** — "A full day of nutrition for a [toddler], on official CDC/WHO guidance"
(example profiles only). It's the single asset that best fits how moms actually behave
(See → Save → Research → Buy), it's natively repurposable to a Reel and a TikTok from
the same frames, and it carries both halves of the moat — practical value + honest
authority — with zero guilt or fear.

### Sources (moms)
- [BSM Media / National Law Review — Study finds Instagram ranks highest for purchase likelihood among moms (584 US moms, April 2026)](https://natlawreview.com/press-releases/study-finds-instagram-ranks-highest-purchase-likelihood-among-moms)
- [TikTok for Business — How TikTok helps moms navigate the stages of motherhood](https://ads.tiktok.com/business/en/blog/moms-of-tiktok)
- [Sprout Social — Social media demographics to inform your 2026 strategy](https://sproutsocial.com/insights/new-social-media-demographics/)
- [eMarketer — Mothers turn to digital spaces for assistance and distraction](https://www.emarketer.com/content/mothers-turn-digital-spaces-assistance-distraction)
- [Suzy — The mental load of moms: how brands can help, not hinder (73% / 90% data)](https://www.suzy.com/blog/the-mental-load-of-moms-how-brands-can-help-not-hinder)
- [BSM Media — Meet the Gen Z mom](https://www.bsmmedia.com/meet-the-gen-z-mom/)
- [Bigeye — Marketing to moms: 2026 edition](https://www.bigeyeagency.com/insights/best-ways-advertise-to-moms-marketing-to-moms)
- [Together Agency — Emotional marketing in 2026](https://togetheragency.co.uk/news/emotional-marketing-in-2026-turning-human-insight-into-brand-growth)
- [TrueFuture Media — Instagram reach in 2026: Reels, carousels, caption SEO](https://www.truefuturemedia.com/articles/instagram-reach-2026-algorithm-reels-carousels-caption-seo)
- [Krumzi — 15 Instagram carousel ideas that drive engagement in 2026](https://www.krumzi.com/blog/15-instagram-carousel-ideas-that-actually-drive-engagement-in-2026)
- [CreatorFlow — 8 Instagram trends defining 2026 for creators](https://creatorflow.so/blog/instagram-trends-2026-creators-marketers/)
- [Modash — Top parenting influencers on Instagram (2026)](https://www.modash.io/find-influencers/parenting)
- [Sprout Social — Facebook group marketing: how to build a thriving community](https://sproutsocial.com/insights/marketing-tips-facebook-groups/)
- [SocialBee — How to promote your brand in Facebook Groups](https://socialbee.com/blog/facebook-groups/)
- [Elfsight — Facebook limits and account blocks: avoiding bans in 2026](https://elfsight.com/blog/facebook-limits-and-blocks-avoiding-account-bans/)
- [UMA Technology — How to use Facebook's new moderation tools to manage your groups](https://umatechnology.org/how-to-use-facebooks-new-moderation-tools-to-manage-your-groups/)
- [The Review Collective — The rise of transparent parenting brands: how trust is redefining childcare in 2026](https://thereviewcollective.com/2026/05/19/the-rise-of-transparent-parenting-brands-how-trust-is-redefining-childcare-in-2026/)
- [Planable — How to repurpose TikTok videos to Instagram, YouTube and more in 2026](https://planable.io/blog/repurpose-tiktok-videos/)
- [ScaleLab — Repurposing content for Shorts, Reels, TikTok: best practices 2026](https://scalelab.com/en/repurposing-content-for-shorts-reels-tiktok-best-practices-in-2026)
- [The Apricots Media — Should you repurpose Instagram Reels for TikTok?](https://www.theapricotsmedia.com/blog/should-you-repurpose-instagram-reels-for-tiktok)

---

## Setting up the social accounts

The strategy sections above ("Marketing to moms," TikTok playbook, hooks) tell you
*what to post and where.* This section is the **plumbing**: the actual account-type
choice, the click-by-click setup, the handle/bio/link to lock in, and what to do
**now** vs. **at launch** — for one person, in an afternoon. It does **not** repeat
the content strategy; pair it with those sections. Honest-health-claims guardrail
applies to every bio below: no medical claims, no fear, no diagnosis.

### 0. The one decision that governs everything: account type

The single most consequential setup choice is **Business vs. Creator** on TikTok and
Instagram — because **Business accounts are locked out of the trending-sound
library** that drives organic reach, while Creator accounts get the full catalogue.
For an indie whose entire growth plan is *organic* short-form (TikTok playbook §C,
hooks, moms §6), that restriction directly kneecaps the one channel you're betting on.

| Platform | The two options | What "Business" costs you | **Pick for GrowWell** |
|---|---|---|---|
| **TikTok** | Creator vs. Business | Business is limited to the **Commercial Sound Library** (~150k cleared tracks) — you **lose most trending sounds**; CML-audio posts averaged **~12% lower view-through** in 2025 testing, and ~80% of viral content rides trending audio. | **Creator account.** |
| **Instagram** | Professional → **Creator** vs. **Business** | Business is restricted to the **Meta Sound Collection** (~14k commercial tracks) — **no trending sounds**, which throttles Reels reach. | **Creator account** (it's still a "Professional" account — full analytics + ads). |
| **Facebook** | **Page** vs. personal profile | A personal profile for a brand violates Meta's terms and has no analytics, ads, scheduling, or roles. | **Facebook Page** (the only correct option). |

**Why Creator wins for a solo indie, point by point:**
- **Music/sound library (the deciding factor).** Creator = full trending-audio access
  on both TikTok and IG; Business = commercial-only. Riding trending sounds is the
  cheapest organic-reach lever you have, so don't trade it away.
- **Link-in-bio.** Both TikTok Creator and IG Professional accounts can put a clickable
  link in bio (IG supports up to **5 native links** — see §3), so Business buys you
  nothing here.
- **Analytics.** Creator accounts get full native analytics (the per-video 3-second
  retention curve you need for the hooks workflow). No disadvantage vs. Business.
- **Ads eligibility.** You can still **boost/Spark-Ads a proven organic winner** from a
  Creator account when the time comes (the hybrid model in §C). You do **not** need a
  Business account to run the small, late-stage paid boosts GrowWell plans.
- **What Business is actually for** — physical-storefront features: a street address,
  "Book/Call" buttons, product catalogues, automated DMs at scale. GrowWell is a
  no-storefront digital app, so none of that applies.

> **Net recommendation:** **TikTok Creator + Instagram Creator (Professional) +
> a Facebook Page.** Switching is free and instant (≈30 seconds) and you keep all
> followers/content, so if a future need ever demands Business features you can flip —
> but start on Creator to protect organic reach.

### 1. Step-by-step creation (2026 flows)

Do these on the **phone app** (TikTok/IG are mobile-first); the Facebook Page is easier
on desktop. Use the support email **growwell.app.help@gmail.com** as the account email
for all three so there's one inbox to manage, and **turn on two-factor auth** on each.

**TikTok (→ Creator account):**
1. Install TikTok → **Sign up** with the growwell email (or "Use phone/email").
2. Set the **username** (your claimed handle — §3) and a strong password.
3. Go to **Profile → ☰ (top-right) → Settings and privacy → Account → Switch to
   Creator Account**.
4. **Select a category** — choose *Education* or *Health & Wellness* (not a storefront
   category). Finish setup.
5. Add profile photo, name, and bio (§3–4); add the bio link once eligible.

**Instagram (→ Creator / Professional account):**
1. Install Instagram → **Sign up** with the growwell email → create the **username**
   (§3) and password.
2. On your profile, **Edit profile → Switch to professional account** (or **☰ →
   Settings and activity → For professionals → Switch to professional account**).
3. Pick a **category** (e.g. *Health/Beauty* or *App Page* / *Product/Service*) →
   when asked **"Creator or Business," choose Creator** (full music library).
4. Add profile photo, name, bio, and the bio link(s) (§3–4). Optionally connect the
   Facebook Page (lets you schedule both from Meta Business Suite — §6).

**Facebook Page (NOT a personal profile):**
1. A Page must hang off *a* personal account on the backend (it needn't be public).
   On desktop go to **facebook.com/pages → Create new Page** (or app: **☰ → Pages →
   Create**).
2. **Page name:** `GrowWell` (or `GrowWell — Child & Family Nutrition` for search). Add
   up to **3 categories**: *Health/Wellness Website*, *App Page*, *Parenting*.
3. **Description** (≤255 chars): the FB bio from §4.
4. **Create Page**, then add: profile photo (sprout icon), a cover image (brand
   green / app screenshot), website link, and a **Call-to-action button** —
   set it to **"Use App"/"Learn More"** pointing to the website now, the App Store
   at launch (§5). The 2026 "New Pages Experience" makes the Page act like its own
   profile; you switch into it to post as GrowWell.

(*YouTube, briefly:* claim the **same handle** as a Channel — Shorts are a third home
for the exact TikTok/Reel cuts — but don't build it out yet. One channel created and
named is enough for now; treat it as a parking spot.)

### 2. Brand assets to have ready before you start

- **Profile photo:** the **green sprout icon** from `assets/appstore-icon.png`, exported
  as a square PNG. Use the **identical** image on all platforms — it gets cropped to a
  **circle** on every one, so keep the sprout centred with padding.
- **Cover/banner (Facebook):** a simple brand-green banner or a clean app screenshot
  (the dark "Garden after dark" UI pops). 1640×856 is safe for FB.
- **Display name + bio** (§3–4) and **website URL** (`https://growwellnutrition.netlify.app`).
- **2FA** turned on, and the email/password saved in a password manager.

### 3. Profile optimization — handle, name, photo, link

**One handle, claimed everywhere (do this first, today).** Cross-platform consistency
is the whole game: same handle, same icon, same bio voice, so a mom who discovers you
on TikTok finds the *same* you on Instagram (moms §1 — discover→research→trust spans
all three). Propose, in order of preference — **check availability on all four
platforms (TikTok, IG, FB, YouTube) before committing to one:**

1. **`@growwell`** — cleanest, but likely taken on at least one platform.
2. **`@growwellapp`** — explicit, search-friendly, and "app" reads as legitimate.
3. **`@growwellnutrition`** — matches the website domain; longest but on-brand and
   almost certainly free everywhere (fits all limits: IG/TikTok usernames cap at
   30/24 chars).

> Pick the **highest option that's free on *every* platform** — uniformity beats
> getting `@growwell` on one and `@growwell_app_official` on another. A free
> handle-checker (e.g. Namecheckr/HandleGrab) tells you in one search.

**Display name (the searchable field — use keywords, not just the brand):**
- TikTok / Instagram name: **`GrowWell · Child & Family Nutrition`** (IG/TikTok index
  the *name* field for search, so the words "child," "nutrition," "family" help you
  surface; keep "GrowWell" first).
- Facebook Page name: **`GrowWell — Child & Family Nutrition`**.

**Profile photo:** the sprout icon (§2), identical on all platforms.

**Link strategy (and the Linktree question):**
- **Now (pre-launch):** point the bio link to the **website**,
  `https://growwellnutrition.netlify.app` (consider adding a "notify me at launch"
  line there so the click isn't wasted).
- **At launch:** swap in the **App Store URL** as the primary link.
- **Linktree — skip it for now.** A solo brand with *one* real destination doesn't need
  a link aggregator: TikTok gives one bio link, and **Instagram now supports up to 5
  native links** in-bio (so you can list Website + App Store + TikTok with zero
  third-party tool, no extra hop, no analytics middleman, faster load). Only revisit a
  link-in-bio tool if you later juggle several live destinations (App Store + Play
  Store + a newsletter + press). One destination = one direct link.

### 4. Ready-to-paste bios (honest CTA, no medical claims)

Positioning is fixed (Dunford): the **private, evidence-based** alternative to
data-hungry tracking apps; the parent is the hero, GrowWell the calm guide. Each bio =
benefit + the privacy wedge + an honest CTA, inside each platform's limit and norm.
Swap the CTA's "Free on iOS →" for "Coming to the App Store — link below" until launch
(§5).

**TikTok** (bio limit ~80 chars; tight, emoji-friendly, link in the bio field):
- **Primary:**
  `Know what your kid needs in a day. Private, on-device. CDC/WHO-based 🌱`
- **Alternate:**
  `A private child-nutrition app. No account, nothing leaves your phone 🌱`

**Instagram** (bio limit 150 chars; line breaks + a clear CTA line work well):
- **Primary:**
  `Daily child & family nutrition + growth — private, on your phone.`
  `Targets from CDC · WHO · DRIs. Not medical advice.`
  `🌱 7-day free trial → link below`
- **Alternate:**
  `Know your child is eating well & growing on track — calmly, privately.`
  `No account. Nothing leaves your phone. Evidence-based.`
  `🌱 iOS → link below`

**Facebook Page** (description ≤255 chars; full sentences, community tone):
- **Primary:**
  `GrowWell helps families know their child is eating well and growing on track —
  with daily nutrition targets and growth percentiles based on CDC, WHO and National
  Academies guidance. Fully private: no account, nothing leaves your phone. General
  guidance, not medical advice.`
- **Alternate:**
  `A private, evidence-based nutrition & growth tracker for the whole family —
  children through seniors. Everything stays on your device: no account, no tracking,
  no ads. Built by a parent. 7-day free trial on iOS. Not medical advice — always ask
  your paediatrician.`

> Every bio pairs a benefit with the wedge and an honest CTA, and none claims to
> diagnose or treat. "Based on CDC/WHO" is true (authority moat, Cialdini); "not
> medical advice" keeps it honest and clears platform health-claim review.

### 5. The pre-launch question — what to do NOW vs. AT LAUNCH

GrowWell is in App Store review, so there's **no App Store URL yet** — but that's no
reason to wait. New accounts need **7–14 days of real activity to earn the platform's
trust signals** (skip it and a brand-new account posting cold gets rate-limited/sand-
boxed), and you want **1–2 months of consistent posting *before* launch** to warm the
algorithm and have an audience the day you go live. So the accounts are an *asset to
build now*, not a launch-day chore.

**DO NOW (this week):**
- **Claim the handle on all four platforms** (TikTok, IG, FB, YouTube) immediately —
  even the ones you won't post on yet — so no one else takes `@growwell*`.
- **Fully set up** TikTok Creator + IG Creator + FB Page: icon, name, bio, 2FA.
- **Bio link → the website** (with a "notify me at launch" capture if you can add one).
- **Start posting** the §C pillar videos (privacy hook, "a full day for a 4-year-old,"
  founder story) **before launch** — pre-launch warming *is* the marketing, and the
  founder/"build-in-public" angle is genuinely strong pre-launch content.
- Use the **example profiles (Theo/Mia)** in every demo — never real child data (also
  literally demonstrates the privacy promise).

**AT LAUNCH (flip these):**
- **Swap every bio link to the App Store URL** (TikTok, IG primary link, FB CTA button
  → "Use App").
- Update the CTA line in each bio from "Coming soon / link below" to **"Free 7-day
  trial on iOS →."**
- Post a **launch announcement** to the warmed audience and pin it.

### 6. Setup checklist + free tooling

**Setup checklist (tick once):**
- [ ] Handle availability checked on TikTok, IG, FB, YouTube — one consistent handle chosen.
- [ ] **TikTok** created → **switched to Creator** (Education/Health category).
- [ ] **Instagram** created → **switched to Professional → Creator**.
- [ ] **Facebook Page** created (not a personal profile) + CTA button set.
- [ ] **YouTube** handle/channel claimed as a parking spot.
- [ ] Same **sprout icon** (centred, circle-safe) on all four.
- [ ] Display **name** includes keywords (child/nutrition/family).
- [ ] **Bio** pasted from §4 on each (right limit, honest CTA, no medical claims).
- [ ] **Bio link → website now**; reminder set to swap to App Store at launch.
- [ ] **2FA** on; email = growwell.app.help@gmail.com; password manager saved.
- [ ] First 3 posts (the §C pillars) filmed and queued.

**Verification — where it matters:** Meta offers paid **verification** (Meta Verified)
for the IG account and FB Page; **skip it pre-launch** (it's a recurring cost, not worth
it at zero followers). The free, higher-value move is **claiming a custom Facebook Page
URL** (`facebook.com/growwell…`) once the name is set, and keeping the handle identical
everywhere — consistency *is* your authenticity signal at this stage. Revisit paid
verification only if impersonation becomes a real problem post-launch.

**Free tooling + a one-person posting workflow:**
- **Native first for short-form.** Finish each video in the *posting* platform's own
  editor (caption, trending sound) so the algorithm reads it as native — never post with
  another platform's watermark (moms §6 repurposing flow). This matters more than any
  scheduler.
- **Scheduling: Meta Business Suite (free)** for Instagram + Facebook — connect the IG
  Creator account to the Page and schedule both feeds/Reels from one place at $0.
- **TikTok**: use the **native scheduler** in TikTok Studio (free, web) — but for
  trending-sound videos, posting *manually* from the app gives the best sound access and
  reach.
- **If you ever want all three in one dashboard**, **Buffer's free plan** (3 channels)
  covers exactly TikTok + IG + FB for a solo operator — start there before paying for
  anything.
- **Consistency is the system:** same handle, same icon, same bio voice, one shoot →
  TikTok + Reel + carousel + FB contribution (moms §6). Batch-film, finish native, and a
  sustainable **3×/week for 8+ weeks** beats a heroic week you can't repeat (§C).

**Highest-leverage next action:** **today, check `@growwell` / `@growwellapp` /
`@growwellnutrition` across all four platforms, claim the best available one
everywhere, and stand up the TikTok *Creator* account** — so the 7–14-day trust clock
starts now and you can post the first founder/privacy video this week, well ahead of the
App Store approval.

### Sources (setup)
- [Hootsuite — TikTok Business vs. Personal/Creator account: 2026 guide](https://blog.hootsuite.com/tiktok-business-vs-personal/)
- [Third Chair — TikTok Commercial Library: what brands can really use](https://usethirdchair.com/blog/tiktok-commercial-library-what-brands-can-really-use)
- [TokPortal — TikTok Creator account vs Business account: which to choose](https://www.tokportal.com/vs/tiktok-creator-account-vs-business-account)
- [TikTok Support — Switching to a Creator or Business account](https://support.tiktok.com/en/using-tiktok/growing-your-audience/switching-to-a-creator-or-business-account)
- [CreatorFlow — Instagram Creator vs Business account: full comparison (2026)](https://creatorflow.so/blog/instagram-creator-vs-business-account/)
- [trymaas — Why your Instagram Business account can't use trending music](https://www.trymaas.com/blog/instagram-business-account-trending-music-risks/)
- [Meta Business Help — Set up a professional Instagram account](https://help.instagram.com/502981923235522/)
- [Meta Business Help — Create a Facebook Page for your business](https://www.facebook.com/business/help/473994396650734)
- [SocialRails — How to create a Facebook Business Page in 2026](https://socialrails.com/blog/create-facebook-business-page)
- [Linktr.ee — How to add multiple links to your Instagram bio](https://linktr.ee/blog/how-to-add-multiple-links-to-instagram-bio)
- [howmanywords — Instagram character limits 2026 (bio 150, username 30)](https://howmanywords.app/blog/instagram-character-limits)
- [SocialWhisper — TikTok character limits 2026 (bio 80)](https://www.socialwhisper.app/guides/tiktok-character-limit)
- [HandleGrab — Social media username rules & limits 2026](https://www.handlegrab.com/blog/social-media-username-rules-limits)
- [followr.ai — How to warm up your social media account (2026)](https://followr.ai/blog/how-to-warm-up-your-social-media-account)
- [blog.mean.ceo — Pre-launch social media checklist for startups (2026)](https://blog.mean.ceo/pre-launch-social-media-checklist-startups/)
- [Buffer — Best social media scheduling tools in 2026](https://buffer.com/resources/social-media-scheduling-tools/)
- [Later — Best social media scheduling tools in 2026](https://later.com/blog/social-media-scheduling-tools/)
