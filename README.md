# PottyBloom storefront

Headless Shopify storefront: Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4, Shopify Storefront API, Shopify-hosted checkout.

```bash
npm install
cp .env.example .env.local   # add Shopify credentials; without them the app runs on DEV fixtures
npm run dev                  # http://localhost:3000
npm run lint && npx tsc --noEmit && npm run build
```

- `src/lib/config.ts` — nav, announcement bar, bundle tiers, size guide, option-name mapping (edit freely)
- `src/content/copy.ts` — benefits, FAQ, comparison copy (VERIFY items flagged)
- `src/lib/shopify/` — Storefront client, queries, normalizers, dev fixtures; cart ops run server-side via `/api/cart`
- `src/components/product/PurchasePanel.tsx` — reusable bundle/variant builder (any product with Pattern/Size options + tiers; falls back to plain option selectors)
- `docs/` — asset requirements and launch checklist
