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

## Sources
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
