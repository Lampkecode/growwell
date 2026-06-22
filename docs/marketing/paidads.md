# GrowWell — Paid ads & ad monetization

Two opposite things share the word "ads," and it's worth nailing the difference before
spending a dollar or a day:

- **AdSense = you *earn*** by showing Google's ads **on your own site/content** (you're the
  *publisher*). Researched in depth below, as requested.
- **Google Ads / Apple Search Ads = you *pay*** to put GrowWell in front of people (you're
  the *advertiser*). This is the lever that actually grows an app — covered at the end.

> Brand note that frames everything here: GrowWell's wedge is **privacy — no ads, no
> tracking, on-device**. That makes AdSense (literally "put ads on your property") a live
> contradiction to manage carefully, and makes the *buy* side the real paid-growth play.

---

## 1. Google AdSense — the deep dive (you, the publisher, earn)

### What it is
AdSense lets a **publisher** place Google-served ads on a **website, blog, or YouTube
channel**. Advertisers bid for those slots through Google's auction; you earn a share of what
they pay. It is **not** how you buy traffic — it's how a content property makes money from its
own visitors.

### How it pays
- **Per-impression model.** Since **2024**, AdSense pays publishers **per impression** (it
  used to be largely per-click). The metric that matters is **RPM** — revenue per **1,000
  impressions**. (Click-based CPC still exists in the mix, but impressions drive the payout.)
- **Revenue share.** Publishers keep **80%** of the ad revenue after the buying platform's
  fee — which nets to **~68%** when the ad is bought through Google Ads. Google keeps the rest.
- **Auction.** Moved to a **first-price auction** (highest bid wins, pays its bid) in line with
  the rest of the industry.
- **What sets RPM:** niche (advertiser demand), audience geography (US/UK/CA pay far more than
  low-CPM regions), placement/format, device, and seasonality. Parenting/health *can* carry
  decent CPMs, but indie sites typically see low-single-digit to ~$10 RPM — small money until
  traffic is large.

### Eligibility & approval (2025)
- **18+**, with a Google account, and you **own** the property.
- **Original, high-quality content** — copied/scraped/AI-spun content is the #1 rejection.
  No hard traffic minimum, but in practice aim for **~10–15 genuine, substantial articles**
  before applying; Google judges quality, not a magic number.
- **Required pages:** **About, Privacy Policy, Contact** (GrowWell already has privacy/legal on
  the site).
- **Clean design, real organic traffic**, and compliance with the **AdSense Program Policies**
  (no prohibited content, no invalid/incentivized traffic, an `ads.txt` file, and a compliant
  **consent banner / CMP** for EEA/UK visitors).
- **Review:** usually **48 hours to ~2 weeks**.

### Getting paid
- **Threshold: $100** (US; varies by currency). Earnings accrue over a month, finalize at
  month start, and pay out **between the 21st–26th** of the following month if you're over the
  threshold with no holds. Net-30-ish, monthly.

### The honest verdict for GrowWell
**Don't run AdSense — at least not now.** Reasoning, not reflex:
1. **It can't go in the app.** The app is premium + privacy-first; ads there would break the
   product and the wedge. AdSense could only live on the **marketing site**
   (`growwellnutrition.netlify.app`).
2. **Even on the site it's off-brand.** A landing page whose headline is "your kid's data never
   leaves the phone" then serving third-party Google ad tags (with their tracking + a consent
   banner) undercuts the one thing that makes GrowWell different. Bad trade.
3. **The economics don't justify it.** At indie traffic levels, AdSense earns lunch money while
   adding cookie-consent friction and slowing the page — the same page whose **only job is to
   convert a visitor into a download**. Every pixel should push the install, not a $0.004
   impression.
4. **Where it *could* make sense later:** if GrowWell spins up a genuinely high-traffic,
   **separate** content hub (SEO nutrition guides) that you're fine monetizing with ads and
   that doesn't carry the app's privacy promise. Even then, weigh it against just using that
   traffic as a clean funnel to the app.

**Bottom line:** keep the site a **fast, ad-free conversion funnel.** The privacy story is worth
more than AdSense pennies.

---

## 2. The paid ads that actually grow GrowWell (you, the advertiser, pay)

Since the doc is "paidads," here's the buy-side in one screen — the real paid lever for an
iOS-first app. Detail belongs in `shortform-apps.md` (ASO/launch) and its own future section;
this is the orientation.

- **Apple Search Ads (do this first).** Highest-intent paid channel for an iOS app: someone
  searching the App Store for "toddler nutrition" / "baby food tracker" is mid-decision.
  **Basic** (cost-per-install, near-zero setup) to start; **Advanced** for keyword-level control.
  Pairs directly with ASO — bid on the same terms you're optimizing the listing for.
- **Google Ads — App campaigns (UAC) / Search.** Drives installs across Search, Play, YouTube,
  and the display network; largely automated (you give creative + a target CPA/ROAS). Good for
  Android later or cross-platform; on iOS, attribution is blunter post-ATT, so measure cautiously.
- **Meta/TikTok paid** = amplifying the organic short-form playbook with budget. Only once the
  **trial→paid** conversion is solid (see `general-marketing.md`) — paid acquisition into a
  leaky paywall just loses money faster.

**Discipline (from the canon):** don't spray. Test **two** channels cheaply — **Apple Search
Ads** + one of {Google App campaigns, TikTok} — kill the loser, pour into the winner. And the
**offer/onboarding** decides whether any of it pays back; paid traffic exposes a weak paywall
instantly.

---

## 3. Google Ads — advertising the app (the deep dive)

This is the buy-side answer to "how do I run Google ads for GrowWell." For an **app**, the
product is **Google App campaigns (AC)** — not regular Search campaigns.

### What App campaigns are
You **don't** hand-build ads or pick keywords. You give Google **assets** (headlines,
descriptions, images, and **video**) + a **budget** + a **bid goal**, and the system
auto-assembles ads and runs them across the whole Google estate: **Search, Google Play
(Android), YouTube, Discover, and the Display/AdMob network.** Machine learning does the
targeting, placement, and creative mixing; your job is **good assets + a clear goal + clean
measurement.**

### Bidding & budget
- **Target CPI (tCPI)** — the entry point: set a target cost per install; the system buys
  installs near it. Choose **"All users"** (max volume) or **"Users likely to take an in-app
  action"** (higher-value installs — better for a trial→paid product like GrowWell).
- **Target CPA (tCPA)** — optimize for an **in-app event** (e.g. trial start) once you can
  measure it. **Avoid tROAS** for app installs — Google's own guidance says tCPI/tCPA perform
  better here.
- **Budget rule of thumb:** daily budget ≥ **50× your target CPI** so the campaign gets enough
  conversions to exit "learning." (At a $3 CPI target that's ~$150/day — real money; size the
  test honestly or it never learns.)

### iOS measurement — read this before spending
iOS is **privacy-throttled**, and it changes the math:
- Attribution runs on **Apple's SKAdNetwork (SKAN 4.0)** — **aggregated, delayed, coarse**
  (postbacks at 0–2 days / 3–7 / 8–35; conversion values 0–63 or low/med/high). You will **not**
  get clean per-user "this ad → this subscriber" data. Apple is moving to **AdAttributionKit
  (AAK)** (big WWDC 2025 update) as SKAN's successor.
- **Consolidate to ≤ 8 iOS App campaigns** — SKAN imposes a hard campaign-ID limit; more than
  that degrades measurement.
- To optimize for **in-app events** (trial, subscribe) you must add the **Google Analytics for
  Firebase SDK** + define a **SKAN conversion-value schema**. Install-only optimization can run
  on SKAN alone.

### The privacy tension (flag, don't bury)
GrowWell's brand is **no analytics / no tracking**. Two honest options:
1. **SKAN-only, no SDK** — keep the app exactly as private as it claims; optimize for *installs*
   only, accept coarse measurement. Cleanest for the brand.
2. **Add Firebase purely for ad measurement** — lets you optimize for *trial/subscribe*, but it
   puts a Google measurement SDK in a "we don't track you" app. That's a **measurement/marketing
   SDK, not user data leaving the device for features** — defensible, but it's a real brand
   decision, not a default. If you do it, say so plainly in the privacy policy.
For an indie privacy app, **option 1 (or just not running Google AC on iOS yet)** is the
honest default.

### Verdict for GrowWell (iOS-first)
- **Apple Search Ads is still first.** Higher intent (App Store searchers), better iOS targeting
  and measurement than Google AC on iOS, near-zero setup. Prove payback there first.
- **Use Google App campaigns when:** (a) you launch **Android** (AC shines on Play, full
  measurement), or (b) ASA is profitable and you want incremental iOS volume — knowing iOS
  measurement will be fuzzy.
- **Creative is the gate:** AC leans hard on **YouTube/video**. No video assets = you're leaving
  most of the network unused. For a solo dev, a few short vertical app-demo videos (reuse the
  TikTok cuts — see `shortform-apps.md`) are the unlock.

### Minimal setup
1. Google Ads account → **New campaign → App promotion → App installs**, pick the iOS app.
2. Add **assets**: 5+ headlines, 5+ descriptions, several portrait/landscape images, **2–3
   videos**. More good assets = more surfaces.
3. Bid **tCPI**, "users likely to act," **one** consolidated campaign to start; daily budget
   ≥ 50× tCPI.
4. Measurement: SKAN-only to start (installs), or Firebase + SKAN schema if you opt into event
   optimization.
5. Let it run **~2–3 weeks untouched** (SKAN delay + learning); judge on cohort payback, not day-1.

---

## 4. Awareness ads (top of funnel — buy *attention*, not installs)

**What they are.** You pay for **eyeballs and recall**, not clicks or installs. The goal is to
move people from *not knowing GrowWell exists* toward *knowing what it's for*. Success is
measured in **reach, frequency, CPM, video-view rate, and brand/search lift** — never CPI.

**Where they run.**
- **Google: Demand Gen campaigns** (the modern awareness/consideration product — it **replaced
  Discovery**, and in 2025 Google **upgraded Video Action campaigns into Demand Gen**). One
  campaign spans **YouTube + Shorts, Discover, and Gmail** (~3B monthly users) from image/video
  assets. **Video reach** campaigns on YouTube are the purest awareness buy.
- **Meta / TikTok:** "Awareness" / "Reach" / "Video views" objectives — cheap impressions and
  view-throughs.

**How you measure it.** Not by last-click ROI. Use **Brand Lift** and **Search Lift** studies
(available for YouTube Video + Demand Gen) — surveyed recall/consideration, and whether your
branded searches rise after the campaign. Expect **fuzzy, lagged, compounding** results.

**Canon tie-in** (see `general-marketing.md`): this is the **brand-building** half of Binet &
Field's ~60/40, and it does Schwartz's *Unaware → Problem-aware → Solution-aware* job. It builds
slowly and is hard to attribute — the opposite of Apple Search Ads' instant intent.

**Verdict for GrowWell.** **Not your first paid dollar.** A solo indie can't outspend anyone on
reach, and awareness ROI is the hardest to prove. Two honest caveats:
1. **Get awareness for free first.** Organic **short-form video** (TikTok/Reels/Shorts — see
   `shortform-apps.md`) *is* awareness, at $0. Exhaust that before paying for impressions.
2. **When to pay:** only once Apple Search Ads is **profitable** and you want to widen the top of
   funnel — then run cheap **video-view** campaigns whose real job is to (a) make the *problem +
   privacy reveal* land and (b) **seed a warm, on-platform audience** you can re-engage (§5).

## 5. Retargeting ads (re-engage people who already showed interest)

**What they are.** Show ads to people who already touched you — visited the site, watched a
video, engaged on social, or **installed but never subscribed**. Normally the **cheapest, highest-
ROI** spend, because the audience is warm.

**How it normally works — and why GrowWell hits a wall.** Classic retargeting runs on **cookies,
site pixels, email lists, or device IDs (IDFA)**. GrowWell deliberately has **none of those**:
- **No site pixel / no analytics.** Web retargeting needs a Meta/Google **pixel on the landing
  page** — the exact tracking the brand promises it doesn't do. Putting one there contradicts the
  wedge.
- **No accounts / no email list.** There's no signup, so there's **no CRM audience** to retarget.
- **iOS ATT + SKAN.** Even *app* retargeting needs **IDFA** (ATT opt-in only **~15–25%**) plus a
  mobile measurement partner; post-ATT, precision, reporting, and CPA all get **worse**.

So **pixel/list/IDFA retargeting is off the table by design** — a *consequence of the privacy
wedge, not a gap to fix.* Don't bolt tracking onto a "we don't track you" app to chase it.

**Privacy-preserving alternatives that need no pixel or IDFA:**
- **On-platform engaged audiences.** YouTube/TikTok/Meta let you re-show ads to people who
  **watched your videos or engaged with your profile** — that audience lives *inside the platform*,
  built from their own behavior, **no tag on your site**. This is the cleanest "retargeting"
  GrowWell can run: pay a little to *remind your video-viewers* to download.
- **Organic re-engagement.** A steady posting cadence keeps you in front of the same followers
  for free — the indie's real retargeting.
- **App Store mechanics.** Custom product pages, store re-engagement, and well-timed **in-app
  ratings prompts** (local, no tracking) recover warm users without any ad pixel.

**Verdict for GrowWell.** **Skip pixel/list retargeting** — brand and infra both say no, and it's
fine. If you ever want a paid "remind" layer, use **on-platform video-viewer audiences** (built
in §4's awareness views) as a small, warm bottom-of-funnel nudge — not a core channel.

---

## Sources
- [Google Ads Help — About Demand Gen campaigns](https://support.google.com/google-ads/answer/13695777)
- [Google Ads Help — Video Action Campaigns upgrading to Demand Gen](https://support.google.com/google-ads/answer/15110871)
- [Google Ads Help — Set up Brand Lift](https://support.google.com/google-ads/answer/9049373)
- [AdExchanger — Reprioritizing iOS retargeting in a post-ATT landscape](https://www.adexchanger.com/content-studio/how-to-reprioritize-ios-retargeting-in-a-post-att-landscape/)
- [Remerge — App retargeting in the privacy-first era](https://www.remerge.io/findings/blog-post/app-retargeting-in-the-privacy-first-era)
- [Credo — Remarketing, retargeting & privacy as cookies crumble](https://getcredo.com/remarketing-retargeting-privacy-and-cookies/)
- [Google Ads Help — Best practices for iOS App campaigns](https://support.google.com/google-ads/answer/10384955)
- [Google Ads Help — SKAdNetwork install & in-app event reporting for iOS App campaigns](https://support.google.com/google-ads/answer/14892597)
- [Google Ads Help — Set up your SKAdNetwork conversion value schema](https://support.google.com/google-ads/answer/13286653)
- [Google Ads Help — App campaigns overview](https://support.google.com/google-ads/answer/6247380)
- [Adapty — Google App Campaigns playbook (setup & optimization)](https://adapty.io/blog/google-app-campaigns-playbook-2025/)
- [Apple — AdAttributionKit](https://developer.apple.com/adattributionkit/)
- [Google AdSense Help — Difference between AdSense and Google Ads](https://support.google.com/adsense/answer/76231)
- [Google AdSense Help — Eligibility requirements](https://support.google.com/adsense/answer/9724)
- [Google AdSense Help — Program policies](https://support.google.com/adsense/answer/48182)
- [Google AdSense Help — Payment thresholds](https://support.google.com/adsense/answer/1709871)
- [Google AdSense Help — Payment timelines](https://support.google.com/adsense/answer/7164703)
- [Social Media Today — AdSense moves to per-impression payments & delivery thresholds (2024)](https://www.socialmediatoday.com/news/google-announces-change-payment-structure-ad-delivery-thresholds/698696/)
- [Shopify — What is Google AdSense and how does it work](https://www.shopify.com/blog/what-is-google-adsense)
- [Apple — Apple Search Ads](https://searchads.apple.com/)
- [Google Ads — App campaigns](https://support.google.com/google-ads/answer/6247380)

> **Highest-leverage next action:** skip AdSense and keep the landing page a clean, ad-free
> funnel; instead stand up an **Apple Search Ads Basic** campaign on your top 3–5 ASO keywords
> (e.g. *toddler nutrition*, *baby food tracker*, *child growth percentile*) with a small daily
> cap — it's the cheapest way to learn what a paying install actually costs before scaling.
