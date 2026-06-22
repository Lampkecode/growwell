# GrowWell — Pricing economics: market equilibrium & willingness to pay

The **economics underneath** the price tag — the supply/demand and willingness-to-pay
(WTP) logic that decides *what number* goes on the paywall. This complements, not
repeats, the B2C subscription-funnel material in `general-marketing.md` §5 (which covers
*how to present* price — proof before price, packaging, trial reminders, the honest
risk-reversal). This file is the **why $X is the right number**; that file is the **how
to sell it**. The honest-claims guardrail (README / marketbot.md) still applies to any
health framing here.

> **Read this when** you're deciding or defending the price itself, considering a price
> test, or sanity-checking the tier ladder. For paywall copy and funnel tactics, go to
> `general-marketing.md`.

---

## 1. Market equilibrium 101 — then why software breaks it

**The textbook model.** In a normal market, the **demand curve** slopes down (lower
price → more buyers) and the **supply curve** slopes up (higher price → producers
willing to make more, because each extra unit costs more to produce). They cross at the
**equilibrium price** and **equilibrium quantity** — the point where what buyers will
take exactly matches what sellers will make. Above it, surplus (unsold stock pushes price
down); below it, shortage (scarcity pushes price up). Price is the dial that clears the
market.

**Why a digital app breaks this.** That whole model assumes rising marginal cost — the
cost to make *one more unit*. For GrowWell, the **marginal cost of one more subscriber is
≈ $0**: the app is already built; serving copy 1,001 costs essentially nothing (no
servers even — it's on-device; Apple handles delivery). The supply curve is effectively
**flat at zero and infinite** — you can never "run out," and you'll never decline a sale
because the next unit costs too much.

**What that means for how you set price.** When supply isn't the constraint, **cost tells
you almost nothing about price.** A digital product isn't priced "cost + margin"; it's
priced at **what the demand side will bear**. So the entire pricing question collapses to
one thing: **how much is the buyer willing to pay (WTP)?** You are not finding where
supply meets demand — you're reading the **demand curve alone** and choosing the point on
it that maximizes your goal (usually revenue, sometimes reach). Set price by **value to
the parent**, never by what it cost you to build.

> Practical upshot: stop thinking "is $9.99 enough to cover my costs" (it's almost all
> profit after Apple's cut) and start thinking "**what is knowing your child's targets,
> privately, worth to a worried parent per month** — and what number captures the most of
> that across many different parents?"

---

## 2. Price elasticity of demand

**Elasticity** = how much quantity demanded moves when price moves.
- **Elastic** (sensitive): a small price rise loses a large share of buyers. Commodities
  with many substitutes (a generic tracker among 50 free ones).
- **Inelastic** (insensitive): you can raise price and lose only a *small* share. Things
  with few substitutes, strong differentiation, or high personal stakes.

**Why GrowWell sits on the less-elastic end.** Elasticity is driven mostly by **how many
close substitutes exist.** GrowWell's two differentiators — **fully on-device privacy**
and **evidence-based sourcing (CDC/WHO/National Academies DRI)** — are exactly the kind
of unique attributes that *reduce* substitutability. A privacy-minded, evidence-seeking
parent who specifically wants "no account, nothing leaves my phone, official charts" has
**few real alternatives**, so they tolerate a higher price without defecting. The
research is consistent: the more distinct the product and the more it serves a niche that
values that distinction, the **less elastic** the demand, and the more pricing room you
have. (Sources below.) The flip side: don't over-claim the moat — if a parent just wants
"a food log," there *are* free substitutes, and for *them* you're elastic. Your
less-elastic buyer is the **best-fit, privacy-led parent**, which is who you target
anyway.

**The revenue-maximizing intuition.** Raising price has two opposing effects: **+margin
on every buyer who stays**, **−volume from buyers who leave**. Keep raising price while
the margin gained outweighs the volume lost; stop when the next increase loses more
revenue than it gains. For **inelastic** demand, the "volume lost" term is small — so the
revenue-maximizing price sits **higher** than intuition suggests. Most indie devs
under-price out of fear; a differentiated, less-elastic product is precisely the case
where there's room to test **up**, not down.

> Health-claim guardrail: "high personal stakes" here means a parent's *desire for
> reassurance and good information* — never imply the app's value is in preventing harm or
> diagnosing a problem. The WTP is for **clarity and privacy**, not a medical outcome.

---

## 3. Willingness-to-pay & the demand curve as a distribution

A single market price hides a crucial truth: **different parents will pay different
amounts.** The demand curve *is* that distribution — line everyone up from the parent who
would pay the most to the one who would pay the least, and you've drawn the curve. At any
single price:

- Parents **above** that price on the curve would have paid more — you left money on the
  table with them. The value they got beyond what they paid is **consumer surplus**.
- Parents **below** that price won't buy at all — they valued it at, say, $5 and you
  charged $9.99. The value that *could* have existed but didn't is **deadweight loss**
  (sales that never happen).

Plain definitions:
- **Consumer surplus** — what a buyer *would have* paid minus what they *did* pay. (Buyer's
  "bonus.")
- **Producer surplus** — what you charged minus the (near-zero) cost to serve. For a
  digital app, producer surplus ≈ **the whole price**, which is exactly why capturing more
  of the curve is so valuable here.

**The core tension:** one price can't be high enough to harvest the top of the curve *and*
low enough to include the bottom. You either price high (capture the enthusiasts, lose the
budget-sensitive) or price low (include everyone, leave the enthusiasts' surplus on the
table). The way out of that trap is **tiers** — §4.

---

## 4. Price discrimination via tiers = capturing more of the curve

GrowWell's ladder — **$9.99/mo · ~$47.99/6-month · $59.99/year** — is textbook
**second-degree price discrimination**: instead of guessing each parent's WTP, you offer
a **menu** and let them **sort themselves** by commitment.

> ⚠️ **Verify the ladder against the live app.** This file uses the three tiers given in
> the brief ($9.99/mo, ~$47.99/6mo, $59.99/yr). The in-repo funnel doc
> (`general-marketing.md` §3/§5) and `STORE-LISTING.md` currently describe **monthly +
> annual** only. Confirm what `lib/subscription.ts` / App Store Connect actually offer
> before quoting these numbers in shipped copy. The economics below hold for whatever the
> real ladder is.

**How the self-selection captures more curve:**
- The **commitment-shy / low-WTP / "just trying it" parent** picks **monthly** at $9.99 —
  low cash risk, easy exit. You capture them instead of losing them to "too expensive up
  front."
- The **committed / high-WTP / privacy-true-believer parent** picks **annual** at $59.99 —
  they were always going to stay, and they happily pre-pay. You capture more of *their*
  surplus, and front-load the cash.
- The **6-month tier** catches the in-between parent and, just as importantly, acts as a
  **decoy/anchor** that makes the annual look like the smart buy.

**Why the annual "anchor + per-month framing" works.** Two effects stack:
1. **Anchoring.** Showing the monthly first ($9.99 × 12 = ~$120/yr implied) makes $59.99/yr
   read as **~50% off** — the monthly is the anchor that makes annual feel like a deal.
2. **Per-month reframing of the annual.** "$59.99/year" feels like a big lump; "**just
   $5.00/month, billed yearly**" reframes the same number against the parent's monthly
   mental budget. Show the *per-month equivalent* on the annual tier — it's the single
   most effective annual-plan presentation move.

This is also why you **discount the annual, not the monthly** (see `general-marketing.md`
§5): the monthly is your low-WTP on-ramp and your churn magnet — keep it at full price as
the anchor; pull people onto the stickier annual with the savings.

**Free trial = WTP discovery, not a discount.** The 7-day free trial isn't really a price
cut — it's a **risk-reversal that surfaces WTP**: the parent experiences the value first,
then self-sorts into "worth $9.99/mo to me" or not. It moves the buyer *along their own
demand curve* by converting uncertain value into experienced value, which is why trials
lift conversion in considered, trust-sensitive categories. (Funnel mechanics — Day-0
decisions, trial-end reminders — live in `general-marketing.md` §3, not here.)

> First-degree (perfect, per-person) price discrimination is impossible and creepy here,
> and a no-account/no-data app couldn't do it anyway. **Tiered self-selection is the
> honest, privacy-compatible way to capture more of the curve** — the parent chooses; you
> never profile them.

---

## 5. Finding the equilibrium price in practice (no economist needed)

You don't need a demand-curve regression. Four grounded methods, ranked by what a solo
indie can actually do:

**a) App Store price A/B + localized price testing — your real lab.**
Apple/RevenueCat let you ship price experiments and read trial-start and trial→paid deltas
*without collecting any user data yourself* (consistent with the no-backend, privacy
stance). RevenueCat's Experiments can run **remote-config price tests without an app
update**, and **localized/regional testing** lets you trial a higher price in one market
and read the result. This is the closest thing to directly observing your demand curve.
**Caveat (the honest constraint):** at indie install volume, price A/B tests are **slow
and statistically noisy** — you may not get a clean read for months. Treat them as
confirmation of a hypothesis, not your only input.

**b) Van Westendorp Price Sensitivity Meter — judgment when you can't run big tests.**
A 4-question survey (ask problem-aware parents — e.g. in the communities you're already
in) that locates an *acceptable price range* without needing huge samples:
1. At what price is this **too expensive** to consider?
2. At what price is it **expensive but you'd still consider it**?
3. At what price is it a **bargain / good value**?
4. At what price is it **so cheap you'd question the quality**?
Plotting the cumulative curves yields the acceptable band and an indifference/optimal
point. It's imperfect (states intentions, not behavior) but it's **cheap, fast, and
runnable by one person** — exactly the indie's substitute for a big experiment.

**c) Competitor price bands — the market's revealed answer.**
What comparable parenting/health apps charge tells you the band buyers already accept:
- **Solid Starts (Tracker / Compass):** **$19.99/mo, $99.99/yr** (verified, US App Store).
  A direct, well-funded comparable in baby/toddler feeding — and notably **~2× GrowWell's
  monthly.**
- General subscription-app context (RevenueCat 2026): North America median **revenue per
  install ≈ $0.55 at Day 60**, ~5× higher than India/SE Asia — which is *why* localized
  pricing matters and why a US-led parenting app can support a real price.
The takeaway: **the band tolerates more than $9.99/mo.** A serious, differentiated
parenting app at ~$20/mo exists and sells.

**d) The value anchor — what is it priced against in the parent's head?**
Frame $9.99/mo against references the parent already values:
- **One pediatrician visit** (co-pay alone often $20–50+) dwarfs a month of GrowWell —
  *frame as "less than a co-pay," never as "instead of seeing your doctor."*
- **Other kids/parenting subscriptions** the parent already pays (a single kids' streaming
  or learning app is often $5–15/mo) — GrowWell sits comfortably inside that habit.
Anchoring to a higher-value reference raises perceived fairness without changing the price.

> Use all four together: **competitor bands set the ceiling/floor, Van Westendorp finds
> the band's center, the value anchor justifies it, and store A/B confirms it.** No single
> method is reliable solo; the convergence is.

---

## 6. The GrowWell verdict

**Where $9.99/mo likely sits.** Probably **below** the revenue-maximizing point, not above
it. The signals all point the same way: (1) demand is **less elastic** than a generic
tracker because of the privacy + evidence moat (§2); (2) the nearest serious comparable,
Solid Starts, charges **~2× more** ($19.99/mo) and sells (§5c); (3) the value anchors
(co-pay, other kids' subscriptions) make $9.99 look modest (§5d). The classic indie error
is under-pricing a differentiated product out of fear — and GrowWell shows the fingerprints
of exactly that.

**Is there room to test higher? Likely yes — but test, don't leap.** The moat that makes
demand inelastic is *real* but it protects the **best-fit privacy-led parent**, not the
casual "I want a free food log" user. So the move is **a price test up, on the annual or a
new market first** (lower blast radius than touching the monthly anchor), watching
trial→paid, not just trial-starts. Two honest cautions: a higher price needs the **proof +
authority** to justify it on the paywall (`general-marketing.md` §5) — price and perceived
credibility must rise together; and Apple's price tiers + the Small Business Program 15%
rate mean **every dollar of price increase is almost pure margin**, which makes even a
small successful uplift very valuable.

**Things this changes vs. the current funnel doc:** `general-marketing.md` assumes
monthly + annual; if the **6-month tier** is live, it's doing real work as the decoy/anchor
and should be reflected there. And the annual tier should show its **per-month equivalent**
("~$5/mo, billed yearly") — that's the highest-ROI *presentation* change, separate from any
price-level change.

### Highest-leverage next action

**Run a localized App Store price A/B test that raises the *annual* tier (e.g. $59.99 →
$79.99) in one comparable market — and add the "~$X/month, billed yearly" per-month framing
to the annual option now.** It's the lowest-risk way to probe whether the privacy+evidence
moat supports a higher price (touching annual, not the monthly anchor; one market, not all),
it reads trial→paid directly through App Store Connect without collecting any user data, and
the per-month reframing is a free conversion win regardless of the test result. Pair any
increase with stronger proof/authority on the paywall so credibility rises with price.

### Sources
- [Van Westendorp's Price Sensitivity Meter — Wikipedia](https://en.wikipedia.org/wiki/Van_Westendorp's_Price_Sensitivity_Meter)
- [SurveyMonkey — How to use the Van Westendorp Price Sensitivity Meter](https://www.surveymonkey.com/market-research/resources/van-westendorp-price-sensitivity-meter/)
- [Sawtooth Software — Van Westendorp pricing model explained](https://sawtoothsoftware.com/resources/blog/posts/van-westendorp-pricing-sensitivity-meter)
- [Bizfluent — How does product differentiation affect price elasticity?](https://bizfluent.com/how-does-product-differentiation-affect-price-elasticity.html)
- [Paddle — Price elasticity of demand: formula and examples](https://www.paddle.com/blog/price-elasticity)
- [CORE Econ — Demand, elasticity, and revenue (the firm and its customers)](https://books.core-econ.org/the-economy/microeconomics/07-firm-and-customers-05-demand-elasticity-revenue.html)
- [RevenueCat — How to run an A/B price test in your mobile app](https://www.revenuecat.com/blog/engineering/price-testing-for-mobile-apps/)
- [RevenueCat — A/B price testing guide for mobile apps](https://www.revenuecat.com/blog/engineering/mobile-app-a-b-price-testing-guide/)
- [RevenueCat — State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps/)
- [TechCrunch — Apple expands App Store price points; RevenueCat rolls out A/B price testing](https://techcrunch.com/2022/12/07/as-apples-app-store-expands-price-points-options-revenuecat-rolls-out-a-b-price-testing-tools/)
- [Solid Starts: Baby First Foods — App Store listing (competitor price band)](https://apps.apple.com/us/app/solid-starts-baby-first-foods/id1564189151)

---

## 7. Price ↔ conversion rate — the tradeoff, not the dial

§1–§6 answered "**what number** maximizes revenue per buyer" (WTP, elasticity, tiers).
This section answers the adjacent question that trips up most price tests: **what does
moving the price do to the *conversion rate*, and to net revenue overall?** It extends
the elasticity material in §2 — read that first; this is the same curve seen through the
funnel. Trial→paid benchmarks live in `general-marketing.md` §1 (hard paywall ≈ **10.7%**
at Day 35; well-run trials **44–45%**) — referenced here, not restated.

### 7.1 The core tradeoff: it's a product, not a maximum

Net subscription revenue is a **product of three terms**:

> **net revenue ≈ price × conversion-rate × traffic**

Raising price almost always **lowers conversion** (fewer trial-starters convert; some
never start) but **raises revenue per converter**. The two pull in opposite directions —
exactly the "+margin on stayers / −volume from leavers" tension from §2. So the goal is
**not** maximum conversion (that's $0) and **not** maximum price (that converts no one) —
it's the **price that maximizes the product**. Conversion rate alone is a vanity metric
here: a lower conversion rate at a higher price can be *more* money.

**Worked example at GrowWell's numbers.** Hold traffic constant — say **1,000 trial
starts/month** — and use a plausible hard-paywall trial→paid of **~12%** at $9.99 (just
above the §1 median of 10.7%, since GrowWell is differentiated). The question is what
happens to *net revenue per cohort* when price moves and conversion shifts with it:

| Monthly price | Plausible trial→paid | Paying subs (of 1,000) | Gross monthly rev | Net @ 85% (SBP) |
|---|---|---|---|---|
| **$7.99** | 13.5% | 135 | $1,078.65 | ~$917 |
| **$9.99** (today) | 12.0% | 120 | $1,198.80 | ~$1,019 |
| **$12.99** | 10.0% | 100 | $1,299.00 | ~$1,104 |

Read it carefully: dropping to **$7.99 lifts conversion ~1.5 pts but *loses* revenue** —
the extra converters don't pay for the discount on everyone. Raising to **$12.99 costs ~2
pts of conversion but earns more**, because each converter is worth 30% more. The
conversion-rate numbers above are **illustrative assumptions, not measured** — the *shape*
(higher price can win despite lower conversion) is the durable lesson; the exact
break-even depends on GrowWell's real elasticity, which only a test reveals (§7.4). And
this is **monthly only** — annual converters are worth multiples more over their lifetime
(`general-marketing.md` §1: monthly bleeds, annual retains), so the same +price move is
even more favorable on the annual tier, which is why §6 says test there first.

### 7.2 What the subscription-app data actually shows

The fear that "raising price tanks conversion" is **usually overblown for differentiated
apps** — and the aggregate data leans the other way:

- **Higher-priced apps convert *better* on download→paid, not worse.** RevenueCat's 2025
  report: median **Download-to-Paying ≈ 2.66% for high-priced apps vs 1.49% for
  low-priced**; Day-35 paid ≈ **2.7% vs 1.5%**. Higher price correlates with *higher*
  install→paid, not lower. ⚠️ This is **correlation, not a controlled price test** —
  premium-priced apps also tend to be more differentiated, better-onboarded, and aimed at
  less price-sensitive audiences. It does *not* prove "raise your price and conversion
  goes up." It *does* refute "premium price = dead funnel," and it matches the §2 moat
  logic: serve a less-elastic, best-fit buyer and a higher price is survivable.
- **Trial→paid runs the *other* way — lower price converts a higher % of trials.** Same
  report: trial→paid ≈ **47.8% for low-priced vs 28.4% for high-priced**. So the two
  conversion metrics disagree by design: cheap apps convert a bigger *slice* of trials but
  each is worth less; premium apps convert a smaller slice of bigger-value buyers and more
  of their *installs* overall. This is the §7.1 tradeoff in real data — **never optimize a
  single conversion %; optimize price × conversion.**
- **Ranges are wide — treat these as directional.** RevenueCat aggregates ~75,000+ apps
  across every category; Health & Fitness, the nearest bucket, hits ~**12% download→paid
  only at the P90** (top decile) — the median is far lower. Cross-category medians hide
  enormous spread. Use them to *kill bad hypotheses* ("premium kills conversion" — false),
  not to predict GrowWell's number.

**How price interacts with GrowWell's setup:**
- **Hard paywall (GrowWell's model):** the whole app is behind the trial, so there's *no
  free tier to convert from* — your funnel is **trial-start → trial→paid**, and price hits
  both. A higher price suppresses trial-*starts* a little (sticker shock at the paywall)
  *and* trial→*paid* a little. The §1 lever still dominates: a well-run trial (Day-0 value,
  reminders) moves trial→paid from ~10% toward ~40%+ — **a far bigger swing than any price
  move** — so fix the paywall/onboarding *before* chasing price.
- **Trial length × price:** longer trials currently convert better (RevenueCat: ~**45.7%
  for longer vs 26.8% for shorter**), and a longer trial gives a higher price more time to
  *earn* its WTP (the parent experiences value before the charge — §4). GrowWell's 7-day
  trial sits in the better-converting band; don't shorten it to rush a higher-priced charge.

### 7.3 Psychological price points — what's evidenced vs folklore

- **Charm pricing ($9.99 vs $10) — real but modest, and possibly fading.** The classic
  MIT/Chicago field experiments found 9-endings beating *both* higher and even *lower*
  round prices in some catalogs (the famous $39 > $34 result). But replications are
  **mixed**, recent estimates of the lift are small (low single-digit % conversion
  improvement, not the headline "+24/35%"), and some retailers have *moved away* from
  .99 to protect a premium-quality image. **Verdict: keep $9.99 (it's the App Store
  default convention and costs nothing), but don't expect a meaningful conversion gain
  from the ending itself — it's table stakes, not a lever.**
- **Annual per-month reframe — well-evidenced and high-ROI.** "$59.99/year" vs "**~$5/mo,
  billed yearly**" reframes the lump against the monthly mental budget. This is the
  strongest, cheapest presentation move (see §4) and consistently lifts annual take-rate
  in subscription apps. **Do it.**
- **Anchoring with a higher tier — well-evidenced.** Showing the monthly first makes the
  annual read as a discount; a higher decoy tier (the 6-month, or a future "family" tier)
  pulls choosers toward the target plan. Solid behavioral grounding (§4).
- **Price = quality signal — real, and it matters *more* for a health app.** Too-cheap can
  *lower* trust and conversion when the buyer is judging credibility, which is exactly
  GrowWell's situation: a parent weighing whether to trust nutrition/growth guidance reads
  an ultra-low price as "how good can it be?" RevenueCat's own note — *lowering price in
  some markets can harm brand perception* — supports this. **This is the honest argument
  against discounting the monthly anchor:** $9.99 already risks under-signaling quality vs
  a $19.99 comparable (Solid Starts, §5c); going *lower* could cost conversion, not buy it.
  (Guardrail: "quality signal" = confidence in the guidance and sourcing, never a claim
  the app prevents harm or substitutes for a clinician.)

### 7.4 Why you can't read elasticity from one conversion number

A single before/after conversion reading **cannot** isolate the price effect, because
conversion confounds with everything else moving at the same time:

- **Onboarding & paywall quality** — the §1 lever (10% → 40%+) dwarfs price; a paywall
  tweak shipped the same week as a price change will swamp the signal.
- **Audience mix** — a TikTok spike brings colder, more price-sensitive traffic; an ASO
  cohort searching "private child nutrition tracker" is warmer. Same price, different
  conversion, *no* price effect.
- **Seasonality** — new-year health and back-to-school cohorts convert differently;
  comparing a January price to a July price measures the calendar, not elasticity.
- **Solo-indie noise (the §5a caveat, restated):** at low install volume, monthly cohorts
  are **too small for statistical significance** — a 12% vs 10% difference on a few hundred
  trials is well inside noise. You may wait months for a clean read.

**Implication for any GrowWell price test:** change **one variable**, hold onboarding /
paywall / traffic source / season constant, run **localized or tier-scoped** (one market
or just the annual, per §6) to limit blast radius, and judge on **trial→paid revenue per
cohort**, not the raw conversion %. Convergence with the §5 methods (Van Westendorp,
competitor bands, value anchor) matters more than any single underpowered test.

### 7.5 GrowWell verdict

The moat (§2) makes GrowWell **less elastic**, and the aggregate data (§7.2) says premium
price and a healthy funnel coexist — so the price↔conversion math points the **same way as
§6: there is likely room to test $9.99 *upward*, not down.** Specifically: (1) a price
*cut* almost certainly loses net revenue (the §7.1 $7.99 row) *and* risks the
quality-signal hit (§7.3) — so **don't discount the monthly anchor**; (2) a modest
*increase* trades a couple of points of conversion for more revenue per converter, and is
safest on the **annual tier in one market**; (3) the biggest funnel gains aren't in price
at all — they're in the **onboarding/paywall/trial-reminder** work (§1), which moves
conversion far more than any price point. Don't chase price while the paywall is
unoptimized.

**Highest-leverage next action:** before touching price, **instrument and optimize the
trial→paid funnel** — ship a clear Day-0 paywall (proof + CDC/WHO authority), the "~$5/mo,
billed yearly" reframe on annual, and trial-end local reminders — *then* run the
§6 localized annual price test on top of a known-good funnel. Optimizing the funnel first
both lifts revenue immediately and gives any later price test a stable baseline to read
against (the §7.4 confound problem). One move, do it first: **make the paywall earn the
$9.99 before you test $12.99.**

### Sources (§7)
- [RevenueCat — State of Subscription Apps 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/) — high vs low price download→paid (2.66% vs 1.49%), trial→paid (28.4% vs 47.8%), trial length (45.7% vs 26.8%), upper-quartile price uptick, price-as-quality-signal note.
- [RevenueCat — State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps/) — latest category benchmarks and Day-0 trial dynamics.
- [RevenueCat — Subscription app trends & benchmarks 2026 (summary)](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026/)
- [Business of Apps — App subscription trial benchmarks (2026)](https://www.businessofapps.com/data/app-subscription-trial-benchmarks/)
- [Adapty — Free trial to paid conversion rates](https://adapty.io/blog/trial-conversion-rates-for-in-app-subscriptions/)
- [Anderson & Simester — Effects of $9 price endings on retail sales (field experiments)](https://www.researchgate.net/publication/225849046_Effects_of_9_Price_Endings_on_Retail_Sales_Evidence_from_Field_Experiments) — the foundational charm-pricing evidence (and its limits).
- [Capital One Shopping — Pricing psychology statistics (charm pricing)](https://capitaloneshopping.com/research/pricing-psychology-statistics/) — magnitude estimates; treat headline lifts cautiously.
- [RevenueCat — Price localization guide](https://www.revenuecat.com/blog/growth/price-localization-for-apps/) — why low price can harm perception in some markets.

---
