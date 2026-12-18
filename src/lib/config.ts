/**
 * PottyBloom store configuration. Everything a merchant is likely to tweak lives here.
 * Items marked VERIFY are placeholders that must be confirmed before launch.
 */
export const site = {
  name: "PottyBloom",
  tagline: "Little steps. Big milestones.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "",
  trackingUrl: process.env.NEXT_PUBLIC_TRACKING_URL ?? "",
  reviewsProvider: (process.env.NEXT_PUBLIC_REVIEWS_PROVIDER ?? "none") as
    | "judgeme" | "loox" | "stamped" | "none",
  newsletterAction: process.env.NEXT_PUBLIC_NEWSLETTER_ACTION_URL ?? "",
  freeShippingThreshold: process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD
    ? Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD)
    : null,
  featuredProductHandle: "reusable-potty-training-underwear",
};

/** Announcement bar. Set `enabled: false` or edit text freely. Do not add fake urgency. */
export const announcement = {
  enabled: true,
  text: "Little steps. Big milestones.",
  href: "/collections/all",
};

export const nav = [
  { label: "Shop All", href: "/collections/all" },
  { label: "Potty Training Underwear", href: "/products/reusable-potty-training-underwear" },
  { label: "Potty Training Help", href: "/faq" },
  { label: "Track Order", href: "/track" },
  { label: "About", href: "/about" },
];

/** Shopping categories organised around parenting challenges. `collection` = Shopify handle; hidden until it has products. */
export const challenges = [
  { title: "Daytime accidents", blurb: "Training underwear for the diaper-to-underwear switch.", collection: "training-underwear" },
  { title: "Nighttime & bedwetting", blurb: "Mats and protection for overnight.", collection: "bedwetting" },
  { title: "Out and about", blurb: "Wet bags and travel essentials.", collection: "travel" },
  { title: "Potty confidence", blurb: "Seats, stools and books.", collection: "potty-seats" },
];

/**
 * Bundle tiers (quantity of pairs). Pricing is NEVER set here: totals come from Shopify variant prices,
 * and "savings" only show when Shopify has compare-at prices or an automatic discount applies in the cart.
 * `label` is an optional promotional badge; leave undefined unless justified.
 */
export const bundleTiers = [
  { id: "single", name: "Single Pair", quantity: 1, label: undefined as string | undefined },
  { id: "starter", name: "Starter Pack", quantity: 3, label: undefined },
  { id: "everyday", name: "Everyday Pack", quantity: 5, label: "Most popular" /* VERIFY: only keep if backed by sales data */ },
  { id: "complete", name: "Complete Training Pack", quantity: 8, label: undefined },
];

/** VERIFY with supplier / physical samples before launch. Sizes may also come from the product's `pottybloom.size_guide` metafield. */
export const sizeGuide = {
  note: "VERIFY: confirm weight ranges against supplier sizing chart before launch.",
  rows: [
    { size: "S", weight: "3–6 kg (6.6–13 lb)" },
    { size: "M", weight: "6–12 kg (13–26 lb)" },
    { size: "L", weight: "12–18 kg (26–40 lb)" },
  ],
  tip: "If your child is between sizes, check the product's size notes or contact us and we'll help you choose.",
};

/** Option-name matching so the UI works with whatever Shopify option names you use. */
export const optionNames = {
  pattern: ["pattern", "print", "color", "colour", "design"],
  size: ["size"],
};

export const productMetafieldKeys = [
  "benefits",
  "construction",
  "usage_instructions",
  "care_instructions",
  "size_notes",
  "shipping_returns",
] as const;
