# Lash Globar

A premium lash & lash-extension storefront.
Next.js 16 (App Router) · TypeScript · Tailwind CSS 3 · Framer Motion · Lenis · Zustand · Stripe (card form embedded in the site).

No database: the catalog lives in [`src/lib/products.ts`](src/lib/products.ts), journal articles in
[`src/lib/articles.ts`](src/lib/articles.ts), and the cart in the browser (Zustand + `localStorage`).

---

## Quick start

```bash
npm install
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                     # http://localhost:3000
```

The site runs with **zero errors and no Stripe keys** — checkout simply shows a clear
"Checkout is not configured yet" toast until you add test keys (below).

| Script                                    | What it does                                      |
| ----------------------------------------- | ------------------------------------------------- |
| `npm run dev`                             | Dev server (Turbopack)                            |
| `npm run build` / `npm start`             | Production build / serve it                       |
| `npm run lint`                            | ESLint (flat config, `eslint-config-next`)        |
| `npm run typecheck`                       | `tsc --noEmit`                                    |
| `npm run format` / `npm run format:check` | Prettier (with the Tailwind class-sorting plugin) |

Requires Node ≥ 20.9.

> **Dev-server quirk:** Tailwind v3's JIT sometimes doesn't see _new_ classes added while
> `npm run dev` is running under Turbopack. If a freshly-added class does nothing, restart the dev
> server. Production builds are unaffected.

---

## Design direction — "composed canvas"

The site is built as a set of rectangles on a white canvas, not a scroll of centred sections.

- **Panels.** The header, hero, product areas and footer are discrete panels inset from the viewport by
  one `--frame` (12 / 16 / 20px by breakpoint) and separated by that same gap, so the white canvas
  reads as a consistent margin. Sections run the full width of the frame — there is no max-width column.
- **Hard edges.** Square corners everywhere (the Tailwind radius scale is zeroed), 1px hairlines, flat
  fills, no shadows, no gradients. Product areas are ruled sheets (`HairlineGrid`), not floating cards.
- **Palette.** White canvas · `#F7F4FB` mist panels · `#D4C4EC` lavender blocks (announcement bar,
  promise, newsletter, CTAs) · ink `#2C142C`, sampled from the logo artwork itself.
- **Type.** One family, two voices. **Archivo** is a variable font with a _width_ axis: set wide
  (114%), heavy (800) and uppercase for display — echoing the wide-set caps of the logo — and left at
  normal width for text. **DM Mono** is used only for micro-labels, numbering and spec data. There is
  no italic anywhere (a global guard in `globals.css` forces `font-style: normal`).
- **Hero.** The headline is the hero: sized from its measured width so it spans the panel on one line
  at ≥1025px, two lines on tablet, three on phones.
- **Contrast.** Primary text is AAA (ink on white 16.9:1, on lavender 10.4:1); secondary text
  (`ink-soft` `#6B5F73`) is AA (6.0:1 on white, 5.5:1 on mist).

References studied: rhodeskin.com (inset composition, oversized type, tinted product tiles) and
global.typology.com (square corners, hairline-divided product cells, uppercase grotesk + mono labels),
plus lash-category conventions from Velour and Lilly Lashes (format-first navigation, styles
communicated as spec text).

### Motion (each one earns its place)

| Where          | What                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| Headlines      | Line-masked reveal: words rise from behind a mask, staggered word-by-word and line-by-line (measured)  |
| Photographs    | "Shutter" clip-path wipe + settle from a slight over-scale (CSS-driven, so the hero never waits on JS) |
| Hairlines      | Section rules draw in from the left                                                                    |
| The promise    | Words ink in as you scroll (scroll-scrubbed; reverses on scroll up)                                    |
| Buttons        | Fill wipes up from the base and the label rolls on hover                                               |
| Header         | Tucks away on scroll down, returns on scroll up; "Shop" opens a category mega-menu                     |
| Category index | Hovering a row wipes that category's photograph into a pinned stage                                    |
| Product cards  | 2+ images → crossfade; 1 image → slow zoom; add-to-bag bar rises from the photograph's foot            |
| Overlays       | Menu, search and drawers open with a shutter / slide; Lenis smooth scroll site-wide                    |
| Pages          | Content eases in on every navigation (CSS-only `template.tsx`)                                         |

`prefers-reduced-motion` disables Lenis, the marquee, the headline mask, the image shutter and the
scroll-scrubbed text. To switch Lenis off: `NEXT_PUBLIC_SMOOTH_SCROLL=false`, or remove
`<SmoothScroll />` from `layout.tsx`.

---

## Environment variables

| Variable                             | Purpose                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`               | Absolute origin: metadata, sitemap, JSON-LD (set it to this site's real address before deploying)     |
| `STRIPE_SECRET_KEY`                  | Server-only Stripe key: `sk_test_…`, or in live mode a restricted `rk_live_…` (PaymentIntents: Write) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Required.** Publishable key (`pk_test_…`): it powers the card form embedded in the site             |
| `STRIPE_WEBHOOK_SECRET`              | Signing secret from `stripe listen` / the Stripe dashboard (`whsec_…`)                                |
| `WOO_BRIDGE_SECRET` _(opt.)_         | 32+ character shared secret for the WooCommerce bridge (must match the WordPress plugin)              |
| `WOO_SITE_URL` _(opt.)_              | The WooCommerce site, `https://` only (`http://localhost` allowed in dev). Enables the bridge         |
| `NEXT_PUBLIC_CONTACT_EMAIL` _(opt.)_ | Inbox the `/contact` form opens a `mailto:` to (default `hello@lashglobar.com`)                       |
| `NEXT_PUBLIC_SMOOTH_SCROLL` _(opt.)_ | `false` disables Lenis smooth scrolling site-wide                                                     |

> **`NEXT_PUBLIC_*` values are inlined at build time.** Set `NEXT_PUBLIC_SITE_URL` and
> `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` _before_ `npm run build` / deploying (and redeploy after changing them).
>
> The `…_xxx` placeholder values from `.env.example` are detected as "not configured", so the
> Stripe routes return a friendly 503 instead of crashing.

---

## Payments: the card form is on this site

Customers **never leave the site to pay**. Stripe's card form (the Payment Element) is embedded in the
page: card numbers are typed into Stripe's secure fields, so they never touch our servers, but the page,
the address and the Pay button are ours. Only card payments are offered (Apple Pay and Google Pay work
inside the page); Link, Klarna, Cash App and bank redirects are switched off so no payment step can send
a customer to another site. The only thing outside our control is a bank's own 3-D Secure check on some
cards, which opens inside the page.

- **This store:** bag → `/checkout` (email, shipping address, card) → `/checkout/success`.
- **WooCommerce shop (the bridge below):** the shop sends the customer to `/pay/<token>` on this site, which
  shows only "Order #N" and the total.

## Stripe setup & testing

1. Create a Stripe account and switch to **Test mode**. Copy the keys from _Developers → API keys_ into
   `.env.local` (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
2. Restart `npm run dev` (env files are read at startup).
3. Add something to the bag → **Checkout** (or **Buy now** on a product page) → fill in the page → **Pay**.
   Test cards:

   | Card                  | Result                        |
   | --------------------- | ----------------------------- |
   | `4242 4242 4242 4242` | Succeeds                      |
   | `4000 0027 6000 3184` | Requires 3-D Secure           |
   | `4000 0000 0000 9995` | Declined (insufficient funds) |
   | `4000 0000 0000 0002` | Declined                      |

   Any future expiry, any CVC, any ZIP (US addresses need one).

4. After paying you land on `/checkout/success`, which shows the items and total and clears the bag.

### Webhook (one event: `payment_intent.succeeded`)

In the Stripe Dashboard add an endpoint `https://<this-site>/api/webhooks/stripe` and select the single event
**`payment_intent.succeeded`**. Locally:

```bash
stripe login
stripe listen --events payment_intent.succeeded --forward-to localhost:3000/api/webhooks/stripe
```

The CLI prints a signing secret (`whsec_…`): put it in `STRIPE_WEBHOOK_SECRET` and restart. Test mode and live mode
each have their own endpoint and their own secret.

For this store's own orders the handler prints a `✨ NEW ORDER` block (customer, shipping address, items, totals).
Replace `logOrder()` in [`src/app/api/webhooks/stripe/route.ts`](src/app/api/webhooks/stripe/route.ts) to fulfil orders for real.
The handler verifies the signature against the **raw** request body and returns 500 on failures so Stripe retries.

### How checkout stays safe

`POST /api/checkout/intent` accepts only `{ id, quantity, variant }[]`. Names and prices are looked up **server-side**
from `products.ts`: a client-supplied price is never read. IDs, quantities (1–10), variant options and line count are validated
before Stripe is called. Shipping (US / CA / GB / AU / IN) is a flat $5.99, free over $60 (`FLAT_SHIPPING_CENTS` in
`src/lib/payments.ts`, `FREE_SHIPPING_THRESHOLD` and `SHIPPING_COUNTRIES` in `src/lib/site.ts`). The thank-you page can only
read an order with the payment's secret from the return link. `/checkout` and `/pay/*` cannot be shown inside another site's
frame and are never cached.

---

## WooCommerce payment bridge

Lets a WooCommerce store take card payments through **this site's Stripe account**. The customer pays on a page **on this
site** that shows only **Order #<number>** and the total, with the card form embedded. Nothing about the products is sent to Stripe.

```
WooCommerce checkout ──(1) signed POST──▶  /api/woo/checkout      creates the payment, returns /pay/<token>
        │                                         │
        └──(2) customer is sent to  /pay/<token>  ON THIS SITE, pays in the embedded card form
                                                  │
(5) signed redirect                         Stripe ──(3) webhook──▶ /api/webhooks/stripe
        ▲                                                              │ (3b) signed "paid" message
   /woo/return ◀──(4) the card form returns here                       ▼
        │                                                     WooCommerce plugin completes the order
        └── also sends the signed "paid" message          and the plugin ALSO asks /api/woo/status itself
```

Every hop between the two servers is signed with HMAC-SHA256 using a shared secret and a timestamp
(5 minute window), so neither side can be impersonated or replayed.

### What Stripe sees

- One payment for the order total in USD, **card only**. No product names, SKUs or descriptions.
- Metadata: **only** `woo_order_id`.
- The customer's email, so their receipt goes to the right address.
- The **card statement descriptor is untouched**: whatever is set in the Stripe dashboard applies.

### Which address the payment page uses

The payment link uses **the same address the plugin called** (the "Payment service address" in the plugin's settings), and the
plugin refuses any link that points anywhere else. So the payment page is always on the site you configured. Moving from a
`*.vercel.app` address to your own domain later means: change the plugin's address, change the webhook endpoint URL in Stripe,
and set `NEXT_PUBLIC_SITE_URL` and redeploy. No code change.

### Set up

1. In `.env.local` (and your host's environment): `WOO_BRIDGE_SECRET` (`openssl rand -hex 32`) and `WOO_SITE_URL`
   (the WordPress site's exact canonical address, https, no trailing slash). Without them the bridge routes answer 503.
2. In Stripe, add the webhook endpoint (`/api/webhooks/stripe`) with the one event **`payment_intent.succeeded`**.
   Events that carry `woo_order_id` are forwarded to WordPress; this store's own orders are never touched by that path.
3. Install the WordPress plugin from [`wordpress-plugin/lg-payment-bridge/`](wordpress-plugin/lg-payment-bridge/README.md)
   (zip the folder), set the same secret and this site's address, enable it. **Try it on a staging copy first.**
   To test on the live site, leave **Testing mode** ticked (the default): the method is then shown only to logged-in
   Administrators. Untick it to open it to customers.
4. If Cloudflare / a security plugin blocks the calls, follow the "If your host or security plugins block it" notes in the plugin README.
   (Even if inbound calls to WordPress are blocked, orders still complete: see below.)

### Behaviour worth knowing

- The WooCommerce order is completed **only** from a signed confirmation, or from the shop's own signed question to
  `/api/woo/status`, never by the customer landing on a URL. The plugin also checks that the order was placed with this payment
  method and that the paid amount and currency equal the order total (otherwise the order goes **On hold**). Repeats are harmless.
- **A blocked call can't strand a paid order.** The payment service normally _tells_ WordPress an order was paid (webhook and
  return). That message travels into WordPress, where a firewall or security plugin can block it. So the plugin also _asks_ this
  site (shop to payment service, which isn't blocked): when the customer comes back, every ten minutes for unpaid orders from the
  last six hours, and on demand from the order screen (_Order actions, Check card payment status_).
- If WordPress is unreachable when a payment completes, the webhook returns 500 and says why (`wp_status`, visible in Stripe's
  webhook dashboard), and Stripe retries for days.
- **A firewall block is different.** If Cloudflare (its "Just a moment..." challenge) or a security plugin answers 403 instead of
  WordPress, retrying can never help, so the webhook replies **200** with `forwarded: false` and `wp_status` and logs a warning.
  Nothing is lost: the shop completes the order itself by asking this site (when the customer returns, every ten minutes, and from
  the order screen). Fixing the block (see the plugin README) only makes the confirmation instant.
- A cancelled return carries **no** order number, so it can't be used to look up someone's order.
- If a customer pays **twice** for one order (for example from two open payment pages after the total was edited), WooCommerce
  keeps the first payment and adds one order note: "A second card payment (...) was received ... Refund the extra payment in the
  Stripe Dashboard." Look for that note.
- USD only. Refunds are not synced (refund in Stripe, then record it in WooCommerce).
- Metadata `woo_order_id` is the WooCommerce order **ID**; it equals the order number unless a sequential-order-number plugin is added.

### Compliance reminder

Processing another site's payments on this Stripe account needs Stripe's written approval, which the client reports having.
Keep it on file, and make sure the WooCommerce store is registered with Stripe the way that approval requires.
WooCommerce keeps the itemised order, so send customers an itemised receipt and keep it as dispute evidence: Stripe only sees
the order number and total.

### Testing

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe     # prints the whsec_ for STRIPE_WEBHOOK_SECRET
```

Place a test order on a staging WooCommerce site with the Stripe **test** keys here, pay with `4242 4242 4242 4242`, and check the
order turns **Processing** with a "Card payment received" note. A quick local setup without a real WordPress host:
[WordPress Playground](https://wordpress.org/playground/) can run WooCommerce plus the plugin folder from the command line.

---

## Image mapping (as implemented)

All imagery is referenced through the typed manifest [`src/lib/images.ts`](src/lib/images.ts)
(`IMAGES`) — components never hardcode a path. Images use `next/image` (`fill` + `sizes` +
`object-cover`) with a per-image `object-position` so eyes, faces and products are never cropped out on
mobile. The uncropped files are **moved and renamed only** — not resized, compressed or converted.

| File                                 | Role                                                                                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero/hero-main.png`                 | Home hero photograph (face left; `24% 55%`) · default Open Graph image                                                                         |
| `hero/hero-trio.png`                 | Home "For everyone" band · Our Story lead image                                                                                                |
| `sections/category-strip-lashes.png` | Category index + mega-menu (Strip lashes) · 2nd image on strip products                                                                        |
| `sections/category-extensions.png`   | Category index (Clusters) · 2nd image on cluster products · cluster-vs-strip article cover                                                     |
| `products/strip-lash-case.png`       | Cloud Wisp, Soft Volume, Night Out · hero bestseller                                                                                           |
| `products/cluster-tray.png`          | Everyday/Volume Clusters, Pro Extension Trays · category index (Extensions)                                                                    |
| `products/adhesive-bottle.png`       | Featherlight Bond, Seal & Hold, Gentle Remover · category index (Adhesives)                                                                    |
| `products/applicator.png`            | Precision Applicator, Lash Lift Comb · category index (Tools)                                                                                  |
| `products/kit-flatlay.png`           | Both kits · category index (Kits) · "Pairs well with" visual                                                                                   |
| `products/travel-case.png`           | Travel Case · "reuse" article cover                                                                                                            |
| `sections/editorial-chiffon.png`     | "The ritual" band (home) and "Craft" band (Our Story)                                                                                          |
| `sections/steps/step-1…4.png`        | How it works — **cropped** from the 2×2 tutorial image                                                                                         |
| `sections/lifestyle-cafe.png`        | Reviews portrait (`40% 22%`)                                                                                                                   |
| `journal/journal-1…3.png`            | Journal covers — **cropped** from the 3-panel collage. `journal-2` also feeds the C/D curl guide and the shop's editorial cell                 |
| `sections/newsletter-petals.png`     | Newsletter panel · 404 page                                                                                                                    |
| `assets-source/statement-velvet.png` | **Unused.** The dark plum velvet belonged to the old dark statement section; the lighter redesign doesn't use it, so it sits outside `public/` |

**Crops** ([`scripts/crop-images.mjs`](scripts/crop-images.mjs), lossless PNG extracts): the tutorial
(1254²) → four 623×528 panels with the baked-in step pills trimmed off; the collage (1536×1024) →
`journal-1` flat lay, `journal-2` C-curl vs D-curl, `journal-3` wide lifestyle. The two original
composites are kept in `assets-source/` (outside `public/`, never served).

**Journal covers** (5 articles, 3 crops): care → `journal-1` · curl → `journal-2` ·
cluster-vs-strip → `category-extensions` · removal → `journal-3` · reuse → `travel-case`.

> The photography is the weakest link of the design: several images are generated, low-resolution
> crops (the C/D comparison is 766×508). For a truly agency-grade result, commission or generate
> higher-resolution replacements — especially a macro lash set, an on-model campaign set and a
> consistent product packshot set — and drop them into the same paths.

### Logo

The supplied artwork is `public/images/lash_globar_logo.webp` (dark aubergine on transparent, with ~11%
empty padding). It is left untouched; [`scripts/make-logo-variants.mjs`](scripts/make-logo-variants.mjs)
derives lossless WebP variants in `public/images/logo/` — crops only, nothing redrawn — exposed as
`IMAGES.logo.*`:

| Variant   | File                | Used for                                                                      |
| --------- | ------------------- | ----------------------------------------------------------------------------- |
| `primary` | `logo-primary.webp` | Full lockup (swoosh + LASH GLOBAR + LASH & EXTENSIONS) — Organization JSON-LD |
| `compact` | `logo-compact.webp` | Swoosh + name, tagline removed — header, menu, footer                         |

The compact version exists because the tagline in the full lockup is an unreadable speck at header size
(~4px). To use the full lockup in the header instead, point `Wordmark.tsx` at `IMAGES.logo.primary`.
The script also writes the favicon and touch icon (`src/app/icon.png`, `apple-icon.png`: the swoosh on
ink). If you replace the logo file, re-run `node scripts/make-logo-variants.mjs`.

---

## Project structure

```
src/
├─ app/                      # App Router
│  ├─ page.tsx               # Home (hero + 11 sections)
│  ├─ template.tsx           # page-enter animation
│  ├─ shop/                  # /shop and /shop/[category]
│  ├─ products/[slug]/       # PDP (+ Product JSON-LD)
│  ├─ cart/ · checkout/ · checkout/success/   # on-site checkout (embedded card form)
│  ├─ our-story/ · journal/[slug]/ · faq/ · shipping-returns/ · contact/
│  ├─ api/checkout/{intent,order}/ · api/webhooks/stripe/ · api/newsletter/
│  ├─ api/woo/{checkout,status}/ · pay/[token]/ · woo/return/     # WooCommerce payment bridge
│  └─ not-found.tsx · sitemap.ts · robots.ts · icon.png · apple-icon.png · layout.tsx · globals.css
├─ components/
│  ├─ layout/    Navbar, MegaMenu, MobileMenu, SearchOverlay, CartDrawer, AnnouncementBar, Footer,
│  │             Wordmark, SmoothScroll, Providers, SiteFrame (hides the header, footer and
│  │             announcement bar on /pay so the customer sees only the payment)
│  ├─ ui/        Panel, Label/Tag, Button, ArrowLink, Rule, HairlineGrid, SectionHead, PageHeader,
│  │             RevealText, RevealImage, ScrollFillText, FadeIn, ParallaxImage, Marquee, Accordion,
│  │             Stars, QuantityStepper, Toast, StickyPanel, Loader
│  ├─ commerce/  ProductCard, ProductGrid, ProductGallery, VariantSelector, AddToBagButton, PurchasePanel,
│  │             BenefitTable, CartLineItem, OrderSummary, CartView, CheckoutView, CheckoutSuccess, PayForm,
│  │             ShopBrowser, Filters, SortSelect, ShopSkeleton
│  ├─ sections/  Hero, TickerBand, CategoryIndex, FeaturedProducts, Statement, HowItWorks, CurlGuide,
│  │             EditorialBand, Reviews, StoryBlock, JournalPreview, NewsletterPanel, NewsletterForm, ContactForm
│  └─ journal/   ArticleCard, ArticleBody
├─ hooks/        use-overlay (focus trap · Esc · scroll lock), use-checkout
└─ lib/          images.ts (manifest) · products.ts · articles.ts · cart-store.ts · shop-filters.ts
                 stripe.ts · stripe-client.ts · payments.ts · woo-bridge.ts · checkout-types.ts · site.ts · motion.ts · utils.ts
scripts/{crop-images,make-logo-variants}.mjs      assets-source/      public/images/{…,logo/}
wordpress-plugin/lg-payment-bridge/              # the WooCommerce plugin (not part of the Next.js build)
```

Tokens live in `tailwind.config.ts` and as CSS variables in `globals.css` (keep both in sync). The
button, display, label and link styles are component classes in `globals.css`; button variant names are
written out in full in `Button.tsx` (Tailwind can't see class names built with template strings).

---

## Before you launch — replace the placeholders

- **Ratings & review counts** (`products.ts`), **reviews** (`Reviews.tsx`): illustrative only. Replace with
  real reviews, or remove `aggregateRating` from the product JSON-LD.
- **Founder story, values and timeline** (`our-story/page.tsx`), **FAQ**, **shipping & returns policy**,
  **journal articles**: written as realistic placeholders — have them reviewed.
- **Social links** (`SOCIAL_LINKS` in `src/lib/site.ts`) point at platform home pages.
- **Contact email** defaults to `hello@lashglobar.com`.
- **Shipping rates** (flat $5.99 / free over $60) are examples — match your real rates.
- **Newsletter** signups are validated and logged by `/api/newsletter`; connect your ESP there.
- The header **Account** link shows a "coming soon" notice (guest checkout only).

---

## Notes

- Products with variants (Everyday Clusters, Pro Extension Trays) show **Choose options** on cards
  instead of "Add to bag", so a customer never gets a default length or curl by accident.
- The PDP's sticky panel measures itself, so a panel taller than the viewport scrolls naturally
  until its bottom is visible and then pins — there is never hidden/clipped content.
- Next.js `next dev` writes an `AGENTS.md` into the project root; it's harmless and safe to commit.
