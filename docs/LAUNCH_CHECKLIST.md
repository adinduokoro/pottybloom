# Launch checklist

## Connect Shopify (nothing here touches live settings until you do it)
- [ ] In Shopify admin, install the **Headless** channel → create a storefront → copy the **Storefront API access token**.
- [ ] Copy `.env.example` → `.env.local`, set `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` (server-only; never the Admin API token).
- [ ] Create product `reusable-potty-training-underwear` with options named **Pattern** and **Size** (or change `featuredProductHandle` / `optionNames` in `src/lib/config.ts`). Add per-variant images so swatches work.
- [ ] Set real prices. Savings only appear if you set **compare-at** prices; any automatic discount appears in the cart on its own. Nothing is invented in code.
- [ ] Optional metafields (namespace `pottybloom`, single-line/multi-line text): `construction`, `usage_instructions`, `care_instructions`, `size_notes`, `shipping_returns`, `benefits`. Expose them to the Storefront API.
- [ ] Create collections (`training-underwear`, `bedwetting`, `travel`, `potty-seats`) as products launch; homepage categories appear only when the collection exists and has products.
- [ ] Write policies in Settings → Policies (rendered at `/policies/*`).

## Verify before launch (marked `VERIFY` in code)
- [ ] Size/weight chart (`sizeGuide` in config) vs. supplier data.
- [ ] Care instructions, construction, protection/absorbency language in `src/content/copy.ts`.
- [ ] "Most popular" label on Everyday Pack — remove if unsupported.
- [ ] Bundle tiers (quantities) in `bundleTiers`.
- [ ] Free-shipping threshold (`NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD`) — empty hides the bar.

## Integrations
- [ ] Reviews app (Judge.me / Loox / Stamped) → `NEXT_PUBLIC_REVIEWS_PROVIDER`. No reviews are shown until real ones exist.
- [ ] Order tracking provider URL → `NEXT_PUBLIC_TRACKING_URL`.
- [ ] Newsletter form endpoint → `NEXT_PUBLIC_NEWSLETTER_ACTION_URL`; support email → `NEXT_PUBLIC_SUPPORT_EMAIL`.
- [ ] Meta Pixel + GA4 IDs (load only after cookie consent). **Purchase** is deliberately not fired by this app: checkout is Shopify-hosted, so enable the Shopify **Facebook & Instagram** channel (pixel + Conversions API) and Google & YouTube app so Purchase fires from a confirmed order with deduplication. Pixel content IDs use `shopify_US_<productId>_<variantId>` to match the catalog.
- [ ] Replace logo with clean transparent export; add real photography (`docs/ASSET_REQUIREMENTS.md`).

## Before going live (needs your approval)
- [ ] Deploy (e.g. Vercel), set env vars, set `NEXT_PUBLIC_SITE_URL`, point domain.
- [ ] Test a real checkout with a test order / Bogus gateway.
- [ ] Confirm sitemap at `/sitemap.xml`, submit to Search Console.
- [ ] Lighthouse + real-device pass on iPhone/Android.
