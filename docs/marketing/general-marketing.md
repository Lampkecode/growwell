# GrowWell — General marketing knowledge

Transferable marketing theory applied to GrowWell: the B2C subscription funnel and direct-response discipline. Pairs with the playbooks in shortform-apps.md and profile-setup.md.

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

## The language of persuasive ad copy

This section is about the **words, sentences, sound, and rhythm** of GrowWell copy — the craft
*below* the formulas. The B2C and Direct-response sections above give you the **structure** (PAS,
AIDA, one-reader/one-action, awareness states, the paywall/listing order). This one gives you the
**language** that fills those structures: which words move a parent, which devices make a line
land and stick, how a sentence should be built and how it should *sound* read aloud. Frameworks
from `.claude/agents/marketbot.md` apply throughout — especially **Ogilvy** (specificity, the
benefit, clarity over cleverness), **Schwartz** (mechanism over louder claims in a noisy category),
and **StoryBrand** (the parent is the hero, GrowWell the calm guide). The honest-health guardrail
is not a tax on any of this; §6 shows it is the *source* of GrowWell's language edge.

> **The core tension to design around.** Modern consumers default to **skepticism** — only ~1 in 3
> trust what a seller says about its own product, but ~88% buy from a seller they see as a *trusted
> advisor*. So the job of GrowWell's language is two-handed: be **vivid enough to be felt** and
> **specific/true enough to be believed**. Hype words win attention and lose belief; for a kids'
> health app, losing belief loses everything. Every choice below resolves that tension toward
> *credible vividness*.

### 1. Power words & persuasive vocabulary — the safe list and the banned list

**What actually moves people (the categories, not a magic word bank):**

- **"You" and the possessive "your."** The single highest-leverage word in consumer copy. It makes
  the reader the subject and the hero (StoryBrand). *"Your child's targets,"* not *"children's
  nutrition targets."*
- **Concrete, sensory, picture-making nouns** over abstractions. Ogilvy's Rolls-Royce "electric
  clock" beats "refined." For GrowWell: *"a logged day," "this month's targets," "the growth
  line,"* "a plain-text summary for your paediatrician" — things a parent can see.
- **Strong, active verbs** over adjective piles. Verbs carry motion and certainty; stacked
  adjectives ("powerful, comprehensive, intuitive") carry nothing. *"Know," "track," "log," "see,"
  "check," "plan," "stays."* One good verb beats three adjectives.
- **Specific numbers and real source names.** "$9.99," "7 days," "0–24 months," "CDC, WHO, the
  National Academies." Specificity *is* a power category — concrete numbers read as true; round
  superlatives read as marketing.
- **Plain trust words** that describe a real state, not a hype state: *private, on-device, free,
  honest, calm, no account, nothing leaves your phone.* "Free" still works because GrowWell's trial
  genuinely is.

**GrowWell-safe power-word list** (vivid *and* defensible — use freely):

> private · on-device · your / your child's · know · exactly · track · log · see · check · plan ·
> stays · nothing leaves your phone · free (the trial is) · 7 days · evidence-based · official
> (charts) · CDC · WHO · National Academies · percentile · daily targets · calm · clear · honest ·
> no account · no tracking · cancel anytime · on track · at a glance · in seconds · because

A note on **"because."** It is GrowWell's quietest power word: a reason-giving word that raises
compliance, *and* it forces you to supply the real mechanism. *"We can't email you, **because** we
never collect your data."* Every time you reach for hype, reach for "because + the true reason"
instead.

**Banned list — hype that triggers skepticism or breaks the health guardrail** (do not ship, any
surface):

> **Hype/skepticism triggers:** revolutionary · breakthrough · game-changing · ultimate · #1 ·
> best · world-class · cutting-edge · unparalleled · magic · effortless · supercharge · unlock
> (as hype) · secret · guaranteed · instantly · "now!" (urgency) · amazing · incredible · must-have
>
> **Health-claim landmines (banned for this brand specifically):** healthy(-ier) child *as a
> promise* · optimize/optimal nutrition · boost immunity/brain/growth · ensure · prevent · fix ·
> correct · diagnose · "is your child malnourished?" · "are they falling behind?" · any line that
> implies treatment, diagnosis, or a guaranteed outcome.

Why banned, not just discouraged: superlatives invite the skeptic's "says who?" and have no proof
behind them; urgency words ("now," "instantly") read as manipulation to a 2026 audience; and the
health-claim words are both untrue (GrowWell gives *population estimates for general guidance*) and
reviewable by Apple. The swap is always the same direction — **replace the adjective with a number,
a source, or a verb.**

### 2. Rhetorical devices that sell — each with a GrowWell line

Devices are not decoration; they make a true sentence **easier to process and easier to remember**,
which makes it more believed (processing fluency). Use them on the lines that must stick — headline,
CTA, the one-liner a parent repeats to a friend. Don't lacquer every sentence.

- **Rule of three / tricolon** — three parallel items feel complete and rhythmic; the third lands.
  > *"No account. No servers. Nothing leaves your phone."*
  > *"Log a day, check the trend, plan the week."*
- **Anaphora** — repeating the opening words builds cadence and conviction.
  > *"Your child's data. Your phone. Your call."*
  > *"No account to make. No data to leak. No reason to worry about either."*
- **Antithesis** — set two ideas against each other; the contrast *is* the positioning.
  > *"Reassurance, not alarm."*
  > *"We can't sell your data, because we never collect it."*
  > *"Specific and true beats clever and vague."*
- **Alliteration** — shared sounds make a phrase cohere and stick (use lightly, never at the cost
  of a clearer word).
  > *"Private by design."* · *"Plain, private, parent-to-parent."*
- **Rhyme-as-reason** — rhyming statements are judged *more accurate* than identical non-rhyming
  ones (the Keats heuristic). Powerful, so use it **only on lines that are literally true**, never
  to smuggle a claim past the reader.
  > *"What they need, at a speed you can read."* (about the at-a-glance daily view)
  > *"Track it, don't crack it open to the web."* — *(reject: forced; clarity lost. Shows the rule:
  > if the rhyme bends the truth or the sense, cut it.)*
- **Metaphor / analogy** — make the abstract concrete by mapping it to the familiar. Keep it
  honest; never let the metaphor imply a medical claim.
  > *"A growth chart is a map, not a verdict."* (percentiles as screening, not diagnosis)
  > *"Everything stays in one drawer — and the drawer is your phone."*
- **Parallelism / isocolon** — matched grammatical shapes make comparisons and lists feel
  designed and trustworthy.
  > *"Built for real days, backed by real sources, kept on your real device."*
  > *"$9.99 a month. 7 days free. Cancel anytime."*

### 3. Sentence-level craft — before/after on real GrowWell copy

Six levers, shown on copy that already exists in the listing/paywall:

**a) Second person + active voice.**
- Before: *"GrowWell helps parents feed their children well and watch them grow."* (third person,
  about the app)
- After: **"Feed your child well and watch them grow — and know exactly where they stand."** (you,
  active, parent as hero)

**b) Concrete over abstract.**
- Before: *"Get full access to all features."* (abstract, says nothing)
- After: **"See exactly what your child needs in a day — and log it in seconds."** (picture-making,
  specific action)

**c) Specificity (numbers + real sources).**
- Before: *"Targets you can trust."*
- After: **"Targets from CDC, WHO and the National Academies — figured for your child's age and
  weight."** (the proof *is* the persuasion; this is Ogilvy's specificity moat)

**d) Short words / readability.**
- Before: *"GrowWell utilizes authoritative public-health guidance to generate personalized
  nutritional recommendations."* (jargon, latinate, hard to scan)
- After: **"Your child's daily targets, based on official charts. Plain numbers, no guesswork."**
  (short words; a tired parent reads it at a glance)

**e) Cut the hedge.**
- Before: *"GrowWell can help you get a sense of whether your child may be growing roughly as
  expected."* (four hedges; sounds unsure)
- After: **"See where your child sits on official CDC and WHO growth charts — general guidance, not
  a diagnosis."** (confident about the mechanism; honest about the limit in one clean clause, not
  four weasel words)

**f) Cadence — the sound read aloud.** Vary sentence length; let a short line land after a longer
one. The full stop is a persuasion tool.
- Before: *"GrowWell keeps all of your child's information on your own device and does not use any
  account or server or analytics so that nothing is ever uploaded anywhere at all."* (one breathless
  run-on)
- After: **"Everything stays on your phone. No account. No servers. No tracking. That's the point."**
  (long-ish opener, then three beats, then a four-word period that snaps shut)

> **Read every shippable line aloud.** If you stumble, the reader will. If it sounds like a brochure,
> rewrite it until it sounds like one parent telling another what's true.

### 4. Emotional vs. rational language — and honest loss-aversion

For a **$9.99, health-adjacent, considered** purchase by a worried-but-skeptical parent, the
evidence points one way: **emotion earns the attention; reason earns the money.** High-investment,
high-trust decisions are won by facts, and rational/grounded appeals read as *more authentic and
more authoritative* than emotional ones — which is exactly the brand. So:

- **Lead emotional, close rational.** Open on the felt problem in the parent's own words —
  *"Wondering if your child is eating enough — and growing okay?"* — then resolve with the
  mechanism and the proof: *official charts, on-device, the real numbers.* Feeling opens the door;
  specificity walks through it. (This maps onto PAS/AIDA above; here it's about *which register the
  words are in*, sentence by sentence.)
- **Gain-frame, not fear-frame.** Research is clear: for rational and positive-emotional appeals,
  **gain-framed** lines beat loss-framed ones and provoke less reactance. So GrowWell phrases the
  upside: *"know they're on track,"* not *"don't let them fall behind."*
- **Loss-aversion done honestly — about money and data, never the child.** Loss aversion is real and
  usable, but point it at things the parent can actually lose without it: their **privacy** and a
  fair **trial**. Allowed: *"Most kids' apps quietly collect your child's data."* (true category
  fact) · *"Cancel before day 7 and you're never charged."* (removes the loss of money). **Banned:**
  any loss framing about the child's health — *"falling behind," "missing nutrients," "is your child
  malnourished?"* That is fear-mongering, it breaks the guardrail, and it is the competitor's tell.
- **Reassurance language is the brand's signature register.** Calm, present-tense, definite:
  *"on track," "where they stand," "a map, not a verdict," "you'll know," "nothing leaves your
  phone."* GrowWell is the **guide** (empathy + authority), so the words should lower a parent's
  pulse, not raise it. The calm is the differentiator — competitors raise alarm; GrowWell answers it.

### 5. What kills ad copy (and the brand-specific trap)

The fastest ways GrowWell copy goes dead — with the fix:

- **Jargon / latinate showing-off.** *"Utilize authoritative guidance to generate personalized
  recommendations"* → *"Your child's daily targets, from official charts."* Parents don't talk like
  a methods section; big words build a wall. (A SaaS firm lifted demos sharply just by swapping
  "leverage our API to seamlessly integrate robust functionality" for "connect our software in 5
  minutes." Same lesson.)
- **Hedging / weasel words.** *"may help you get a sense of whether your child might be roughly on
  track"* — every hedge drains confidence. Be **confident about the mechanism** (on-device, official
  charts) and **honest about the limit in one clean clause** ("general guidance, not a diagnosis"),
  rather than fogging the whole sentence with "may/might/roughly/can help."
- **Feature-speak instead of benefit.** *"Includes weight-, height-, and BMI-for-age percentile
  charting with reference bands"* → *"See where your child sits on official growth charts — at a
  glance."* Sell what the parent *gets*, name the feature second.
- **Adjective stacking.** *"A powerful, comprehensive, intuitive nutrition solution"* says nothing
  and sounds like every app. Replace the stack with one number, one source, or one verb.
- **Cleverness over clarity.** A pun the parent has to decode loses to a clear line they grasp in
  one pass — *in a skeptical, noisy category, clarity converts.* If a clever line and a clear line
  tie, ship the clear one.
- **The brand-specific trap: the medical/hype claim.** This is the one that doesn't just weaken copy
  — it can get the app **rejected** and break the trust that is the moat. *"Optimize your child's
  nutrition," "ensure healthy growth," "boost immunity," "prevent deficiencies,"* and the fear hooks
  belong to §1's banned list. The tell that you've drifted into it: the sentence promises an
  **outcome for the child** rather than **information for the parent.** GrowWell never promises the
  child gets healthier; it promises the parent gets clear, honest, private *information.* Keep every
  claim on the parent's side of that line.

### 6. The honesty constraint as a craft advantage

The honest-health guardrail reads like a handicap — no superlatives, no urgency, no fear, no
guaranteed outcomes. It is the opposite. In a category where the **default is distrust** and where
**proof + authority outweigh everything** (Cialdini, kids vertical), the hype words competitors lean
on are the words a skeptical parent has been trained to discount. GrowWell's constraints *force* the
three things that actually persuade this buyer:

- **Specificity** — banned from "best," you reach for "CDC, WHO, the National Academies" and "$9.99,
  7 days." Concrete and true is *more* persuasive than the superlative it replaced (Ogilvy).
- **Concreteness** — banned from abstract hype, you write picture-making lines a parent can see:
  "nothing leaves your phone," "a logged day," "the growth line."
- **The privacy truth** — the one claim in this whole category a competitor **cannot copy and cannot
  fake.** *"We can't email you or sell your data, because we never collect it. That's the point."*
  is the strongest sentence GrowWell owns, and it is strong *only because it is literally true.*

So the through-line for every line you write: **GrowWell wins on language precisely by being
honest.** The hype is the discardable part; the specific, concrete, private truth is the engine.
Write the true sentence, make it vivid, make it land — and it will out-persuade the hype it refused
to use.

### Sources (ad language)
- [Effectiviology — The rhyme-as-reason effect: why rhyming makes messages more persuasive](https://effectiviology.com/rhyme-as-reason/)
- [Wikipedia — Rhyme-as-reason effect (Keats heuristic)](https://en.wikipedia.org/wiki/Rhyme-as-reason_effect)
- [ScienceDirect — McGlone & Tofighbakhsh, "The Keats heuristic: rhyme as reason in aphorism interpretation"](https://www.sciencedirect.com/science/article/abs/pii/S0304422X99000030)
- [Articulate Marketing — The most persuasive words in copywriting](https://www.articulatemarketing.com/blog/most-persuasive-words-copywriting)
- [Copyposse — Copywriting has changed: the skills you actually need (skepticism as default)](https://copyposse.com/blog/copywriting-has-changed-these-are-the-skills-you-actually-need-in-2025/)
- [Hashmeta — Why social proof drives more conversions than copywriting](https://hashmeta.com/blog/why-social-proof-drives-more-conversions-than-copywriting-the-psychology-behind-trust-based-marketing/)
- [VeryGoodCopy — David Ogilvy: specificity, active voice, the benefit](https://www.verygoodcopy.com/david-ogilvy)
- [Readable — What copywriters can learn from David Ogilvy (concrete, short words)](https://readable.com/blog/what-copywriters-can-learn-from-david-ogilvy/)
- [ReadingVine — Rhetorical devices: 34 examples with definitions (tricolon, anaphora, antithesis)](https://www.readingvine.com/collections/rhetorical-devices-examples/)
- [Marketing Management Journal — Gain vs. loss framing in rational and emotional appeals](https://marketingmanagementjournal.scholasticahq.com/article/154848-gain-vs-loss-framing-in-rational-and-emotional-appeals-effects-on-consumer-attitudes-reactance-and-brand-choice)
- [Display Wizard — Emotional vs. rational appeal in advertising](https://www.displaywizard.co.uk/emotional-vs-rational-appeal-in-advertising/)
- [WRIXON — Clarity vs. cleverness in copywriting: why clear is better](https://wrixon.com/clarity-cleverness-copywriting/)
- [Acabo CC — 50 overused marketing words to ditch (with replacements)](https://acabocc.com/50-overused-marketing-words-you-should-ditch-with-better-replacements/)
- [Wikipedia — Weasel word](https://en.wikipedia.org/wiki/Weasel_word)

---

