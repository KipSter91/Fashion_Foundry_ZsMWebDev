<div align="center">
	<picture>
		<source media="(prefers-color-scheme: dark)" srcset="./public/logo_white.png" />
		<img alt="Fashion Foundry" src="./public/logo_black.png" height="96" />
	</picture>
	<h1>Fashion Foundry</h1>
	<p><strong>Modern boutique accessories demo store</strong><br/>Built with Next.js App Router, Sanity, Stripe, Clerk & Framer Motion</p>
	<p>
		<a href="https://nextjs.org">Next.js</a> ·
		<a href="https://www.sanity.io">Sanity</a> ·
		<a href="https://stripe.com">Stripe</a> ·
		<a href="https://clerk.com">Clerk</a> ·
		<a href="https://www.framer.com/motion/">Framer Motion</a>
	</p>
</div>

> This repository is for educational / portfolio purposes only – not a production shop. No real purchases.

---

## 🔭 Full‑Stack Showcase

This project is intentionally structured to demonstrate end‑to‑end product engineering capabilities, not just UI assembly. It covers:

| Area                       | Highlights                                                                                                                                            |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend Architecture      | Next.js App Router, route groups, dynamic segments, ISR + live content hybrid, animated UX with Framer Motion, accessible patterns, responsive design |
| Design System & UX         | Central Button variants, consistent motion primitives, cohesive empty / error / success states, dark & light theming                                  |
| State Management           | Lightweight client cart with derived totals, optimistic reconciliation after server validation                                                        |
| Data Modeling              | Sanity schemas (product, category, order, sale banner) + GROQ queries + image helpers                                                                 |
| API / Server Logic         | Checkout endpoint, cart validation pre-flight, Stripe webhook surface (extensible for order persistence)                                              |
| Authentication & AuthZ     | Clerk session integration, protected profile / orders, ready for server-side verification                                                             |
| Payments Integration       | Secure redirect Stripe Checkout flow, test-mode flow separation, webhook placeholder                                                                  |
| Caching Strategy           | Incremental Static Regeneration + live query fallback, fine-grained revalidate intervals, 404 handling, groundwork for tag-based revalidation         |
| Performance Considerations | Avoid over-fetching, minimal client bundle components, animation performance tuned (spring configs, no layout thrash), image containment strategy     |
| Code Quality & DX          | TypeScript, modular utilities, separation of client/server concerns, clear folder taxonomy, future enhancement roadmap documented                     |
| Extensibility Hooks        | Placeholder for rate limiting, Zod validation, tag revalidation, LRU cache layer, metrics & logging expansion                                         |

Additions like tests (Playwright / Vitest), observability (OpenTelemetry), and infra-as-code (Terraform for env secrets) can be layered without restructuring.

---

## ✨ Features

Frontend / UX

- App Router structure with colocated routes & layouts
- Animated UI (entry, hover, tap, expand) via Framer Motion
- Unified design system: gradient Button variants + size tokens
- Responsive product grid & detail gallery (multiple images)
- Animated cart interactions (quantity counter, price transitions)
- Order history with expandable order cards & thumbnails
- Polished success page (copy order id, iconography)
- Animated not-found page + contextual empty states (search/category/cart/orders)
- Dark / light theme switching

Commerce & Data

- Sanity CMS (products, categories, sale banner, orders schema)
- Live content via `sanityFetch` (realtime edits during development/demo)
- Incremental Static Regeneration (ISR): product list (60s), product detail (120s)
- Graceful fallbacks & 404 handling (`notFound()` for missing/inactive products & invalid categories)
- Client cart store (Zustand) with optimistic reconciliation (validate endpoint)
- Stripe Checkout integration + webhook skeleton (order creation & post-payment flow)
- Clerk authentication (protected profile/orders)

Developer Experience

- TypeScript everywhere
- Module-scoped utility functions (formatPrice, cn, image helpers)
- Separation of server vs client responsibilities
- Reusable motion wrappers & consistent animation primitives

Security / Hardening Considerations (partially implemented)

- ISR + CDN caching (present)
- Input validation (suggested: Zod) – not yet
- Rate limiting on sensitive routes – not yet
- Tag-based revalidation (declined for demo simplicity)
- Inventory reconciliation before checkout (basic validate step)

---

## 🧱 Tech Stack

| Layer             | Tools                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Framework         | Next.js 14+ (App Router)                                          |
| UI / Styling      | Tailwind CSS (utility classes), custom CSS tokens (`globals.css`) |
| Animations        | Framer Motion                                                     |
| Auth              | Clerk                                                             |
| CMS               | Sanity (content lake + live queries)                              |
| Payments          | Stripe Checkout & Webhooks                                        |
| State             | Zustand (cart)                                                    |
| Icons             | Lucide React                                                      |
| Type Safety       | TypeScript                                                        |
| Deployment Target | Vercel (recommended)                                              |

---

## 📁 High-Level Structure

```
app/
	(shop)/products          # Listing + filters + empty states
	(shop)/products/[slug]   # Product detail page (ISR 120s)
	(shop)/cart              # Cart with animated interactions
	(shop)/profile           # Order history (protected)
	checkout/success         # Post-payment confirmation
	api/                     # Routes: checkout, stripe webhook, cart validate, marketing banner
	studio/                  # Embedded Sanity Studio
components/
	ui/                      # Design system (Button, Card, Container, etc.)
	shop/                    # Product & order related components
	layout/                  # Header, Footer, SaleBanner
lib/
	sanity/                  # Live fetch client + queries + image helpers
	hooks/                   # Custom React hooks (e.g., useLiveCart)
store/                     # Zustand cart store
sanity/                    # Studio config & schema types
public/                    # Logos & static assets
```

---

## 🔑 Environment Variables

Create a `.env.local` in the project root. Only set what you actually use; optional ones are marked.

| Variable                             | Purpose                                          | Scope  |
| ------------------------------------ | ------------------------------------------------ | ------ |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`      | Sanity project id                                | Public |
| `NEXT_PUBLIC_SANITY_DATASET`         | Sanity dataset (e.g. `production`)               | Public |
| `NEXT_PUBLIC_SANITY_API_VERSION`     | API version date                                 | Public |
| `SANITY_API_READ_TOKEN`              | (Optional) Read token for live queries w/ drafts | Server |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`  | Clerk frontend key                               | Public |
| `CLERK_SECRET_KEY`                   | Clerk backend key                                | Server |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key                           | Public |
| `STRIPE_SECRET_KEY`                  | Stripe secret key                                | Server |
| `STRIPE_WEBHOOK_SECRET`              | Stripe CLI / webhook signing secret              | Server |
| `NEXT_PUBLIC_APP_URL`                | Base URL (used in redirects / emails)            | Both   |
| `SANITY_PREVIEW_SECRET`              | (Optional) Preview auth secret                   | Server |

> Never commit real secret keys. Use Stripe test keys (`pk_test_...`, `sk_test_...`) only.

---

## 🚀 Getting Started (Local)

1. Clone & install
   ```bash
   npm install
   # or pnpm install / yarn install / bun install
   ```
2. Create `.env.local` (see variables table)
3. Run Sanity Studio (embedded): just start Next.js
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000 (store) and http://localhost:3000/studio (CMS)
5. (Optional) Stripe Webhook in another terminal:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

### Seeding Content

In Studio create:

1. Categories (e.g. Jewelry, Watches)
2. Products referencing categories, set `active: true`, upload images
3. (Optional) Sale Banner document
4. Place a test order by going through checkout (Stripe test card: `4242 4242 4242 4242` / any future date / any CVC)

---

## 🧮 Caching & Data Strategy

- ISR (`export const revalidate`): list 60s, product detail 120s
- Live queries still allow fast content edits while ISR serves stable HTML
- On missing product slug or inactive product → `notFound()` (custom animated 404)
- Invalid category slug (query param) → `notFound()`; valid-but-empty uses animated EmptyProductsState
- Potential future upgrades (not implemented): tag-based revalidation, edge config, LRU memory cache

---

## 🛒 Cart & Checkout Flow

1. User adds items (Zustand store) – small animated header badge updates
2. On checkout: client posts to `/api/cart/validate` (optional reconciliation) then `/api/checkout`
3. Stripe session created; redirect to Stripe Checkout
4. Stripe webhook (server) receives completion → (extend to) persist order in Sanity
5. Success page clears cart & offers navigation (View Orders / Continue Shopping)

---

## 🔐 Authentication & Authorization

- Clerk handles sessions & user data
- Order history/profile pages rely on authenticated user context
- Extendable: guard API routes by verifying Clerk session token server-side

---

## 🎨 Design System Notes

- Button variants: `primary` (gradient), `secondary`, `ghost`
- Button sizes: `sm|md|lg|xl`
- Motion wrappers: consistent hover (scale 1.05 / y -2), tap (scale 0.95)
- Empty states share animation timing for cohesive feel

---

## 🧪 Recommended Future Enhancements (If Productionised)

- Add end-to-end tests (Playwright) for cart & checkout
- Zod validation for API payloads
- Tagged revalidation from Sanity webhook for instant product changes
- Rate limit mutation endpoints (checkout / validate)
- Blur placeholders & responsive image sizes
- Accessibility audit (focus outlines, reduced motion preference)

---

## ⚠️ Disclaimer

This application is a learning / portfolio project. It is NOT audited for security, compliance, taxation or real-world commerce logic. Do not process real customer payments here. Use only Stripe test mode. All product data is sample/demo content.

---

## 🛠 Useful Commands

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run start      # Run built app
stripe listen --forward-to localhost:3000/api/stripe/webhook  # Webhook relay
```

---

## 📄 License

MIT (For learning / demo usage. Remove or adapt if commercialisation occurs.)

---

## � Author

**Zsolt Marku**  
GitHub: [@KipSter91](https://github.com/KipSter91)  
Company: **ZsMWebDev**

For collaboration or inquiries feel free to open an issue or reach out via GitHub.

---

## �🙌 Acknowledgements

- Next.js team, Sanity, Stripe, Clerk, Framer Motion, Lucide
- Inspiration: modern minimalist luxury accessory storefront UI patterns

---

Feel free to fork, explore, and adapt. Contributions (issues / ideas) welcome for learning discussions.
