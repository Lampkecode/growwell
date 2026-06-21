# GrowWell — General marketing knowledge

Transferable marketing theory applied to GrowWell: the B2C subscription funnel, direct-response discipline, and persuasive ad language. Pairs with shortform-apps.md and profile-setup.md. The honest-claims guardrail (README / marketbot.md) applies throughout.

## B2C marketing

The consumer-marketing playbook for a $9.99/mo, 7-day-trial, no-account iOS app run by one person.

### 1. The B2C funnel — and where to spend your scarce hours

The funnel is **awareness → consideration → conversion → retention → referral.** Spend
disproportionately on the back half — that's where the money and leverage are.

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

For GrowWell, ranked:
1. **Conversion (highest leverage).** A solo dev can move trial→paid from ~10% toward ~40%+ with
   onboarding + paywall + trial-reminder work alone — the single best use of engineering time.
2. **Retention.** No CRM to win people back, so retention must be *built into the product* (habit,
   weekly value) and **packaged into the price** (§3, §5).
3. **Awareness** matters but is the slowest, noisiest lever for one person; pick few channels (§2).
4. **Referral** is cheap and on-brand but only pays off once conversion + retention are solid — third.

> Most prospects are **problem-aware** ("am I feeding them right? growing okay?") and don't know a
> private, evidence-based tool exists. So awareness assets lead with the *problem + privacy reveal*;
> conversion assets (paywall) can be product-aware and concrete.

### 2. Channel mix — ranked for one person

Brainstorm every channel, **test three cheaply, pour into the winner.** For a solo indie, ~$0 paid:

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

**Retention built into the product (no CRM):** a healthy weekly habit — log a day, check the growth
trend, plan next week's meals → shopping list. Gentle, parent-serving reminders and streaks that
*help*, never anxiety or "is your child malnourished?" pressure. If a tactic only works by making a
parent feel worse, don't ship it.

### 4. Retention & referral with **no backend** — the privacy constraint as the feature

Server email/push and behavioral retargeting are impossible here. Reframe it: **"We can't email you
because we don't know who you are. Nothing leaves your phone. That's the point."** No-server playbook:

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
- **Referral without tracking:** no referral-*code* infrastructure, so share **content, not codes.**
  A one-tap **"share what a [age] needs in a day"** card (no child data, just the educational target)
  → recipient sees value, finds the app via ASO. Social currency + practical value, public.
- **Community as owned audience:** with no email list, a small **subreddit / build-in-public account**
  is the closest thing to a list you can own without collecting anyone's data.

> Positioning frame: GrowWell is the **private, evidence-based alternative to data-hungry tracking
> apps.** The no-account limitation *is* the differentiator — every "missing" CRM feature is a
> privacy promise kept. Lead with it.

### 5. Pricing, packaging & trust signals for a health/parenting buyer

Trust (proof + authority) outweighs everything in the kids vertical. What moves a parent, honestly:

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
- **Cancel-anytime clarity is a conversion tactic, not fine print.** State plainly on the paywall
  and trial-end notification: *"7 days free. $9.99/mo after. Cancel anytime in Settings — cancel
  before day 7 and you're never charged."* Transparency lifted conversions ~50% in trust-sensitive
  categories and prevents refund/1-star blowback. There's no true "money-back guarantee" (Apple
  handles refunds), so don't claim one — the trial + cancel-anytime is the honest, stronger signal.

### 6. Three honest campaign ideas (privacy + family nutrition)

1. **"It never leaves your phone."** (Privacy wedge — strongest, most shareable.) Organic-TikTok +
   screenshot series: *"Most kids' apps quietly collect your child's data. I built one with no
   account and no servers — everything stays on your phone."* Demo with the example profiles
   (proves it live). CTA inside the story.
2. **"A full day, in 15 seconds."** (Practical-value engine — saves/shares + ASO.) Pick an age,
   show *exactly* what that age needs in a day and log it in seconds. Each video is a shareable card
   and a long-tail ASO match. Framed as general guidance, never diagnosis. Doubles as the onboarding aha.
3. **"Reassurance, not alarm — reading a growth chart."** (Authority + empathy, anti-fear.) Calmly
   explain percentiles as **screening, not diagnosis**, on official CDC/WHO bands. The opposite of
   fear-mongering competitors — that contrast *is* the brand. Works as a landing-page SEO guide
   pulling problem-aware search traffic to the download.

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

**Direct-response (DR) discipline** applied to GrowWell's two real sales pages: the **App Store
product page** and the **in-app paywall.** Assumes the B2C funnel, channel mix, and trial→paid
tactics above. DR's creed is *accountability*: every element earns its place by driving **one
measurable action.**

**Stated up front:** classic DR leans on manufactured urgency, scarcity, and fear — **off-limits**
here (breaks the brand *and* App Store rules). This shows how to get DR's lift the honest way:
specificity, real proof, genuine risk reversal, clarity. §5 is the most important part.

### 1. DR fundamentals mapped onto GrowWell's surfaces

A DR sales page is a single argument with a single ask. The structure — **hook/promise → problem →
mechanism → proof → offer → risk reversal → one CTA** — maps onto both surfaces. GrowWell's **one
action: start the free trial.** Nothing should compete with that ask.

**Run the coherence test first (cheapest DR win).** Read aloud in sequence: strongest ad hook →
store listing's first line → first onboarding screen → paywall headline → CTA. Most apps fail this —
four disconnected messages, losing the prospect at each seam. GrowWell's through-line is fixed:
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

> Note from the 2026 data: **structural** tests (trial length, plan mix, placement) beat
> **copy-only** tests on revenue (~60% vs ~35% win rate). Treat the copy below as the honest
> baseline that makes the structural levers legible — then test the levers in §4.

### 2. Copy formulas + rewritten examples

Most prospects are **problem-aware** — they feel the worry but don't know a private, evidence-based
tool exists. So copy leads with the **problem and the privacy reveal**, not features. Two formulas,
plus the **one-reader / one-action** rule (one parent, one tap — never "explore our features"):

- **PAS** (Problem → Agitate *gently* → Solution): cold/awareness assets.
- **AIDA** (Attention → Interest → Desire → Action): the paywall, where attention is already won.

**Example A — Paywall headline + subhead (AIDA).**
- *Generic (avoid):* "Unlock GrowWell Premium. Get full access to all features."
- **DR rewrite:**
  > **Know exactly what your child needs in a day.**
  > Targets from CDC, WHO and the National Academies — figured out for your child's age and weight.
  > Nothing leaves your phone. No account.
  >
  > **Start my 7-day free trial** · then $9.99/mo · cancel anytime before day 7 and you're never charged

  Benefit-first headline; mechanism = specific real sources; privacy reveal; single CTA with risk
  reversal inline. No hype.

**Example B — Store listing first two lines (PAS, cold traffic).**
- *Generic (avoid):* "GrowWell is a nutrition and growth tracking app for children with many features."
- **DR rewrite:**
  > **Wondering if your child is eating enough — and growing okay?**
  > GrowWell gives you their daily targets and growth percentiles from official CDC/WHO charts —
  > and keeps every bit of it on your phone. No account, no tracking.

  Opens on the parent's question, names the stakes lightly, resolves with mechanism + wedge. Works
  collapsed, before the "more" fold.

**Example C — Paywall for the privacy-led prospect.**
  > **A private place to know your child is on track.**
  > Daily nutrition targets and growth percentiles, on official charts — all on your device.
  > We can't email you or sell your data, because we never collect it. That's the point.
  >
  > **Start my 7-day free trial** · $9.99/mo after · cancel anytime in Settings

  Parent is the hero, GrowWell the calm guide; the "missing" CRM reframed as the promise kept. One ask.

### 3. Risk reversal & the offer — the trial *is* the DR risk-reversal

The **risk reversal** is what makes a cold prospect act — it moves risk from buyer to seller.
GrowWell already has a strong, *true* one (**7 days free + cancel anytime**), so the job is to
present it honestly and prominently, not invent a stronger-sounding one.

- **Transparency is the risk-reverser, and it lifts conversion.** Stating plainly what happens on
  tap — *"7 days free. $9.99/mo after. Cancel anytime in Settings — cancel before day 7 and you're
  never charged."* — removes the surprise-charge fear, raises conversion in trust-sensitive
  categories, and pre-empts the 1-star reviews that sink an indie. Put it **under the CTA**, not in
  fine print.
- **No "money-back guarantee."** Apple owns billing/refunds, so you can't offer or imply one — don't
  claim it (false, risks rejection). The trial + cancel-anytime is the honest, stronger signal.
- **Honest, not a dark pattern.** Instead of relying on people missing the cancel date, the
  **trial-end local notification** (~24h before charge, on-device) actively reminds them to cancel.
  Looks like leaving money on the table; converts better over the lifetime by killing refunds and
  1-star reviews. (EU pre-billing mandates point this way; doing it voluntarily is future-proof.)
- **Offer structure:** add an **annual plan beside monthly**; trial-on-annual is higher-LTV, monthly
  is the low-commitment entry. Present price *last*, after proof reframes $9.99 as reasonable.

### 4. Measurability & testing — DR is accountable, with **no in-app analytics**

DR's virtue is that it's *measured*. GrowWell collects nothing in-app, so **all testing runs through
App Store Connect's metrics and Custom Product Pages (CPPs)** — a constraint, not a blocker.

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

Classic DR's urgency/scarcity/fear toolkit is **banned** — by the brand, and increasingly by Apple
and regulators. A manipulative tactic that nudges conversion 2% today costs you the rating, the App
Store relationship, and the trust that *is* the moat. Hard rules:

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

The throughline: DR's power comes from **directness, specificity, real proof, and genuine risk
reversal** — all of which GrowWell can deploy truthfully. The manipulation (fake urgency, scarcity,
fear) is the discardable part. Keep the engine, drop the dark patterns. Given proof+authority's
dominance in the kids vertical, honesty isn't the compliance tax on conversion — it **is** the
conversion strategy.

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

The **words, sentences, sound, and rhythm** of GrowWell copy — the craft *below* the formulas. The
sections above give the structure; this gives the language: which words move a parent, which devices
make a line stick, how a sentence is built and how it *sounds* read aloud. The honest-health
guardrail isn't a tax on this — §6 shows it's the *source* of GrowWell's language edge.

> **The core tension.** Consumers default to **skepticism** — only ~1 in 3 trust what a seller says
> about its own product, but ~88% buy from a seller they see as a *trusted advisor*. So GrowWell's
> language must be **vivid enough to be felt** and **specific/true enough to be believed**. Hype
> wins attention and loses belief; for a kids' health app, losing belief loses everything. Every
> choice below resolves toward *credible vividness*.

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

Why banned, not just discouraged: superlatives invite "says who?" with no proof; urgency words read
as manipulation; and the health-claim words are both untrue (GrowWell gives *population estimates
for general guidance*) and reviewable by Apple. The swap is always the same — **replace the
adjective with a number, a source, or a verb.**

### 2. Rhetorical devices that sell — each with a GrowWell line

Devices aren't decoration; they make a true sentence **easier to process and remember** (and so
more believed). Use them on lines that must stick — headline, CTA, the one-liner a parent repeats.
Don't lacquer every sentence.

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

For a **$9.99, health-adjacent, considered** purchase by a worried-but-skeptical parent: **emotion
earns the attention; reason earns the money.** High-trust decisions are won by facts, and grounded
appeals read as more authentic and authoritative — exactly the brand. So:

- **Lead emotional, close rational.** Open on the felt problem in the parent's words — *"Wondering
  if your child is eating enough — and growing okay?"* — then resolve with mechanism and proof:
  official charts, on-device, the real numbers. Feeling opens the door; specificity walks through.
- **Gain-frame, not fear-frame.** Gain-framed lines beat loss-framed ones and provoke less
  reactance: *"know they're on track,"* not *"don't let them fall behind."*
- **Loss-aversion honestly — about money and data, never the child.** Point it at what the parent
  can lose without it: privacy and a fair trial. Allowed: *"Most kids' apps quietly collect your
  child's data."* · *"Cancel before day 7 and you're never charged."* **Banned:** any loss framing
  about the child's health — fear-mongering, breaks the guardrail, the competitor's tell.
- **Reassurance is the brand's signature register.** Calm, present-tense, definite: *"on track,"
  "where they stand," "a map, not a verdict," "nothing leaves your phone."* The words should lower a
  parent's pulse, not raise it. Competitors raise alarm; GrowWell answers it.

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

The guardrail reads like a handicap — no superlatives, urgency, fear, or guaranteed outcomes. It's
the opposite. In a category where the **default is distrust** and **proof + authority outweigh
everything**, the hype words competitors lean on are the words a skeptical parent is trained to
discount. GrowWell's constraints *force* the three things that actually persuade this buyer:

- **Specificity** — banned from "best," you reach for "CDC, WHO, the National Academies" and "$9.99,
  7 days." Concrete and true out-persuades the superlative it replaced.
- **Concreteness** — banned from abstract hype, you write lines a parent can see: "nothing leaves
  your phone," "a logged day," "the growth line."
- **The privacy truth** — the one claim a competitor **cannot copy or fake.** *"We can't email you
  or sell your data, because we never collect it. That's the point."* is the strongest sentence
  GrowWell owns, strong *only because it is literally true.*

Through-line: **GrowWell wins on language by being honest.** Hype is discardable; the specific,
concrete, private truth is the engine.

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

## Historical advertising & marketing canon

The general-advertising canon — the figures, frameworks, and campaigns that still
govern how persuasion works, independent of channel or era. Read this as the "why"
under the GrowWell-specific playbooks above. Two through-lines recur and both are
load-bearing for a privacy-first health app: **test, don't guess** (Hopkins → modern
attribution) and **specific + true out-persuades clever + vague** (Ogilvy). Book years
and quotes are checked; disputed attributions are flagged at the end.

### 1. The figures and their durable doctrines

- **Claude C. Hopkins** (1866–1932) — *Scientific Advertising* (1923). The founder of
  measurable advertising. **Track every ad** (keyed coupons), advertise the **"reason
  why,"** *"salesmanship in print"* aimed at one reader, **sampling and offers** beat
  assertion. *"The only purpose of advertising is to make sales."* The intellectual
  ancestor of A/B testing and attribution.
- **John Caples** (1900–1990) — *Tested Advertising Methods* (1932). Proved by mail-order
  response that **the headline is ~80% of the ad**, that you should **test relentlessly**,
  and that **benefit/news/curiosity headlines** beat clever ones. Wrote the legendary
  headline *"They Laughed When I Sat Down at the Piano — But When I Started to Play!"*
  (1925). *"The most important part of any advertisement is the headline."*
- **Rosser Reeves** (1910–1984) — *Reality in Advertising* (1961). Coined the **USP —
  Unique Selling Proposition**: (1) every ad makes a **specific benefit proposition** to
  the buyer, (2) one a **competitor can't or doesn't** offer, (3) strong enough to **move
  the masses**. Repetition + a single claim. (M&M's "melts in your mouth, not in your
  hand.")
- **David Ogilvy** (1911–1999) — *Confessions of an Advertising Man* (1963), *Ogilvy on
  Advertising* (1983). Research-led brand-building with direct-response rigor: **the
  headline does most of the work**, **be specific** (facts, numbers, sources), **sell the
  benefit**, **long copy sells** when the reader is interested, and **brand image** is an
  asset. *"The consumer isn't a moron; she is your wife."* (often paraphrased "is not a
  moron"). *"When you advertise fire-extinguishers, open with the fire."*
- **Bill Bernbach** (1911–1982) — co-founded **DDB** (1949); led the 1960s **Creative
  Revolution**, marrying art + copy and trusting the audience's intelligence (VW, Avis).
  *"The most powerful element in advertising is the truth."* Wit and honesty over
  hard-sell repetition — the counterweight to Reeves.
- **Leo Burnett** (1891–1971) — built brands around **characters and archetypes** with
  "inherent drama" (Marlboro Man, Jolly Green Giant, Tony the Tiger, Pillsbury Doughboy).
  *"When you reach for the stars you may not quite get one, but you won't come up with a
  handful of mud either."*
- **Eugene Schwartz** (1927–1995) — *Breakthrough Advertising* (1966). The
  direct-response strategist's bible. **Stages of awareness** (Unaware → Problem-aware →
  Solution-aware → Product-aware → Most-aware) — match the copy's directness to where the
  prospect already is. **Market sophistication** — as a category gets noisier, you must
  escalate from claim → bigger claim → **mechanism** → identity. *"Copy is not written.
  Copy is assembled."* (Directly underpins GrowWell's "lead with the problem + privacy
  reveal" stance — most prospects are problem-aware, and the market is sophisticated, so
  differentiate on *mechanism* (on-device, official charts), not louder claims.)
- **Gary Halbert** (1938–2007) — *The Boron Letters*; the "Prince of Print." Master of the
  emotional direct-mail sales letter: **the offer is everything**, **enter the conversation
  already in the prospect's head**, and his "starving crowd" parable — **a hungry market
  beats brilliant copy**. (List/market first, message second.)
- **Al Ries & Jack Trout** — *Positioning: The Battle for Your Mind* (1981; from 1972
  *Advertising Age* articles). **Positioning happens in the prospect's mind, not the
  product.** Be **first** in a category, or **create a category** you can be first in; the
  mind is limited, so own **one word**. *"Positioning is not what you do to a product.
  Positioning is what you do to the mind of the prospect."*
- **Philip Kotler** (b. 1931) — *Marketing Management* (1967→). Formalized the academic
  discipline: popularized the **4Ps** (McCarthy's framework), **STP**, the marketing
  concept (start from customer needs), and the marketing funnel. The structured
  counterpart to the copywriters' craft.

### 2. Core frameworks & models

- **AIDA** — **Attention → Interest → Desire → Action.** Commonly credited to **E. St.
  Elmo Lewis (~1898–1904)**; the acronym formalized later. The ancestor of every funnel;
  every asset should move the reader one step.
- **The 4Ps / marketing mix** — **Product, Price, Place, Promotion** (E. Jerome McCarthy,
  1960). Extended to **7Ps** for services (+ People, Process, Physical evidence, Booms &
  Bitner 1981). Reframed customer-side as the **4Cs** — Customer value, Cost, Convenience,
  Communication (Lauterborn 1990).
- **STP** — **Segmentation → Targeting → Positioning.** Choose who, concentrate, then own a
  position in their mind. (Pairs with Godin's "smallest viable audience.")
- **USP** (Reeves) and **ESP** (Emotional Selling Proposition) — the rational vs emotional
  poles of the single big claim.
- **The purchase funnel** — awareness → consideration → conversion → **retention →
  advocacy** (the modern "flywheel"/loyalty-loop extensions). AIDA stretched across a
  measurable journey.
- **Brand equity** — **Aaker** (brand awareness, perceived quality, associations, loyalty)
  and **Keller's CBBE pyramid** (Salience → Performance/Imagery → Judgments/Feelings →
  Resonance). Brand as a measurable asset, built bottom-up.
- **Effective frequency / the "Rule of 7"** — a prospect needs **multiple exposures**
  (Krugman's "three hits"; the marketing folk-rule of ~7) before a message lands. Drives
  **reach × frequency** media math: how many people, how many times.
- **Hierarchy-of-effects** (Lavidge & Steiner 1961) — awareness → knowledge → liking →
  preference → conviction → purchase; the academic sibling of AIDA.

### 3. Enduring copywriting & creative principles

- **The headline / first line does most of the work** — Caples & Ogilvy both measured it
  near 80%. In an app: the **subtitle, the screenshot 1 caption, the paywall H1.**
- **Sell benefits, not features** — "what it does *for you*," not "what it is."
- **Reason-why vs brand/emotion** — Hopkins/Reeves (argue the claim) vs Bernbach/Ogilvy
  (build feeling + image). Best work blends: an emotional hook earning a specific reason.
- **Specificity & credibility** — concrete numbers and named sources beat superlatives
  ("CDC & WHO charts," "$9.99, 7 days" > "the best").
- **Social proof** (real reviews) and **authority** (institutional sourcing) — in health/
  kids verticals these outweigh cleverness; **never fake them.**
- **The offer and a single clear CTA** — Halbert's "the offer is everything"; one action
  per asset.
- **One big idea per asset** (Ogilvy) and **clarity beats cleverness** every time.
- **Story** — a hero (the customer) with a problem meets a guide with a plan (the
  StoryBrand spine; the brand is the guide, never the hero).

### 4. Landmark campaigns & the lesson each taught

- **VW "Think Small" / "Lemon"** (DDB, 1959–60) — self-aware honesty + whitespace; candor
  disarms. Often cited as the best campaign of the 20th century.
- **Avis "We Try Harder"** (DDB, 1962) — turn the **#2 position** into the benefit;
  honest-underdog positioning.
- **De Beers "A Diamond Is Forever"** (N.W. Ayer, 1947; copywriter **Frances Gerety**) —
  a single line manufactured a tradition and a category norm. Endurance of one big idea.
- **Marlboro Man** (Leo Burnett, 1954–55) — a **character/archetype** repositioned a brand
  (from a "women's" cigarette) entirely through imagery.
- **Apple "1984"** (Chiat/Day, dir. Ridley Scott; aired once, Super Bowl XVIII, Jan 22
  1984) — the **event ad**; identity and worldview over product specs.
- **Apple "Think Different"** (TBWA\Chiat\Day, 1997) — brand as a **statement of values**;
  who you are, not what you sell.
- **Nike "Just Do It"** (Wieden+Kennedy, 1988) — three words of pure **identity/attitude**;
  the brand sells the customer's better self.
- **Absolut Vodka** (TBWA, 1980–2000s) — a rigid template made infinitely variable; the
  **bottle as hero**, consistency compounding into equity.
- **Dove "Real Beauty"** (Ogilvy, 2004→) — **values + a social conversation**; purpose
  marketing that aligned product with audience identity.
- **Old Spice "The Man Your Man Could Smell Like"** (W+K, 2010) — **wit + response-speed**
  (real-time video replies) reviving a tired brand; talk to the *buyer* (women) not just
  the user.

### 5. Evolution of channels & measurement

Handbills/print → **radio** (1920s, the sponsored show) → **TV** (1950s, mass reach +
the 30-second spot) → **direct mail** (the measurable workhorse; Hopkins/Caples/Halbert's
lab) → **digital: search, social, mobile/in-app** (1990s→), where Hopkins' keyed coupon
becomes the click, the pixel, and attribution. The eternal tension is **brand-building
(slow, broad, emotional, hard to measure) vs direct-response (fast, targeted, rational,
measurable)** — and the discipline is balancing them, not picking one.

The modern evidence base sharpened the old instincts:
- **Ehrenberg-Bass / Byron Sharp — *How Brands Grow* (2010).** Growth comes from **mental
  availability** (being easy to think of) + **physical availability** (being easy to buy),
  reaching **all category buyers** — especially **light buyers** — and being
  **distinctive** (recognizable assets) more than differentiated. Loyalty is largely a
  by-product of size. Empirically challenged parts of classic STP/loyalty dogma.
- **Les Binet & Peter Field — *The Long and the Short of It* (2013).** Brand-building and
  sales activation do different jobs on different timescales; the efficiency-optimal split
  is roughly **60% brand / 40% activation**. Don't starve the long game for short-term
  conversions. (For a solo app this means: protect a little brand/story effort even while
  most hours go to trial→paid activation.)

### 6. Distilled principles (the timeless takeaways)

1. **Test, don't guess** — keyed response then, attribution now; opinion is the enemy.
2. **The headline / first line is ~80% of the job.** Spend there.
3. **Sell the benefit**, not the feature — "what it does for you."
4. **Specific + true beats clever + vague** — numbers and named sources persuade.
5. **One big idea per asset.** Clarity beats cleverness.
6. **Match directness to awareness** (Schwartz) — meet the prospect where they already are.
7. **Differentiate on mechanism** as a category gets noisy, not on louder claims.
8. **Positioning lives in the mind** — own one word; be first or create a category.
9. **A hungry market beats brilliant copy** (Halbert) — audience/offer before message.
10. **The offer is everything**, paired with one clear CTA.
11. **Proof + authority** carry trust verticals; never fabricate them.
12. **Distinctive brand assets** + **mental & physical availability** drive growth (Sharp).
13. **Reach all category buyers, including light buyers** — don't over-index on loyalists.
14. **Balance brand and activation (~60/40)** — protect the long game (Binet & Field).
15. **Repetition / effective frequency** — one exposure rarely converts.
16. **Emotion earns attention; reason closes** — blend, don't choose.
17. **The customer is the hero; the brand is the guide** (StoryBrand).
18. **Honesty as strategy** (Bernbach) — candor disarms and compounds trust.
19. **Consistency compounds** — a stable template/asset becomes equity (Absolut, Nike).
20. **Respect the audience's intelligence** (Ogilvy) — never talk down.

### Disputed / apocryphal — flag these

- *"Half the money I spend on advertising is wasted; the trouble is I don't know which
  half."* — **attribution unproven.** Variously pinned on **John Wanamaker** (US) and
  **Lord Leverhulme** (UK); the earliest known match is a **1919** speech and **neither
  man's archive contains it.** Use it as folklore, never as a real citation.
- *"The consumer is not a moron…"* — real (Ogilvy, 1963) but the exact wording varies in
  the wild ("isn't a moron; she is your wife"); quote the book wording.
- **AIDA's exact origin/date** is fuzzy — credited to E. St. Elmo Lewis (~1898–1904) but
  the acronym and tidy four-step form were formalized by later writers.

### Sources (historical canon)
- [Quote Investigator — "One-half the money I spend for advertising is wasted…" (attribution unproven)](https://quoteinvestigator.com/2022/04/11/advertising/)
- [Conversable Economist — "Half the money I spend on advertising is wasted" (Wanamaker/Leverhulme)](https://conversableeconomist.com/2018/07/25/half-the-money-i-spend-on-advertising-is-wasted-and-the-trouble-is-i-dont-know-which-half/)
- [Wikipedia — Claude C. Hopkins / *Scientific Advertising*](https://en.wikipedia.org/wiki/Claude_C._Hopkins)
- [Wikipedia — John Caples](https://en.wikipedia.org/wiki/John_Caples)
- [Wikipedia — Rosser Reeves / Unique selling proposition](https://en.wikipedia.org/wiki/Unique_selling_proposition)
- [Wikipedia — David Ogilvy (businessman)](https://en.wikipedia.org/wiki/David_Ogilvy_(businessman))
- [Wikipedia — William Bernbach / DDB](https://en.wikipedia.org/wiki/William_Bernbach)
- [Wikipedia — Leo Burnett](https://en.wikipedia.org/wiki/Leo_Burnett)
- [Wikipedia — Eugene Schwartz / *Breakthrough Advertising*](https://en.wikipedia.org/wiki/Eugene_M._Schwartz)
- [Wikipedia — Positioning (marketing) / Ries & Trout](https://en.wikipedia.org/wiki/Positioning_(marketing))
- [Wikipedia — AIDA (marketing)](https://en.wikipedia.org/wiki/AIDA_(marketing))
- [Wikipedia — Marketing mix (4Ps / 7Ps / 4Cs)](https://en.wikipedia.org/wiki/Marketing_mix)
- [Wikipedia — *How Brands Grow* / Byron Sharp](https://en.wikipedia.org/wiki/How_Brands_Grow)
- [IPA — Binet & Field, *The Long and the Short of It* (60/40)](https://ipa.co.uk/knowledge/publications-reports/the-long-and-the-short-of-it/)
- [Wikipedia — "A Diamond Is Forever" / Frances Gerety](https://en.wikipedia.org/wiki/A_Diamond_Is_Forever)
- [Wikipedia — "1984" (advertisement)](https://en.wikipedia.org/wiki/1984_(advertisement))

> **Highest-leverage next action for GrowWell:** run the **store page + paywall through
> Schwartz's awareness ladder and Ogilvy's specificity test** — the prospect is
> *problem-aware*, so the subtitle/first screenshot should name the problem and reveal the
> private, on-device mechanism with a concrete, source-backed line (CDC/WHO, "nothing leaves
> your phone"), not a feature list. That single rewrite is where this canon pays off first.

---

