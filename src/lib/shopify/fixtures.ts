import type { Collection, Product, Variant } from "./types";

/**
 * DEV FIXTURES — used only when Shopify credentials are missing, so the UI can be built and tested.
 * Names, prices and stock below are fake. They never appear once SHOPIFY_* env vars are set.
 */
const cur = "USD";
const patterns = [
  { name: "Whale Pals (dev)", img: "/images/products/dev-whale.png" },
  { name: "Sage Dots (dev)", img: "/images/placeholders/sage.svg" },
  { name: "Peach Waves (dev)", img: "/images/placeholders/peach.svg" },
  { name: "Cream Meadow (dev)", img: "/images/placeholders/cream.svg" },
];
const sizes = ["S", "M", "L"];

const variants: Variant[] = patterns.flatMap((p, pi) =>
  sizes.map((s, si) => ({
    id: `gid://dev/ProductVariant/${pi}${si}`,
    title: `${p.name} / ${s}`,
    availableForSale: !(pi === 3 && s === "S"), // one sold-out combo to exercise availability UI
    quantityAvailable: 20,
    price: { amount: "9.00", currencyCode: cur },
    compareAtPrice: null,
    selectedOptions: [{ name: "Pattern", value: p.name }, { name: "Size", value: s }],
    image: { url: p.img, altText: `${p.name} training underwear (dev placeholder)`, width: 800, height: 800 },
  })),
);

export const fixtureUnderwear: Product = {
  id: "gid://dev/Product/1",
  handle: "reusable-potty-training-underwear",
  title: "PottyBloom Reusable Potty Training Underwear",
  description: "DEV PLACEHOLDER description. Replace in Shopify admin.",
  descriptionHtml: "<p>DEV PLACEHOLDER description. Replace in Shopify admin.</p>",
  vendor: "PottyBloom",
  productType: "Training Underwear",
  tags: [],
  availableForSale: true,
  featuredImage: variants[0].image,
  images: patterns.map((p) => ({ url: p.img, altText: `${p.name} (dev placeholder)`, width: 800, height: 800 })),
  options: [
    { name: "Pattern", values: patterns.map((p) => p.name) },
    { name: "Size", values: sizes },
  ],
  variants,
  priceRange: { min: { amount: "9.00", currencyCode: cur }, max: { amount: "9.00", currencyCode: cur } },
  seo: { title: "Reusable Potty Training Underwear | PottyBloom", description: "Reusable potty training underwear from PottyBloom." },
  metafields: {},
};

export const fixtureWetBag: Product = {
  id: "gid://dev/Product/2",
  handle: "dev-travel-wet-bag",
  title: "[DEV] Travel Wet Bag",
  description: "Dev-only fixture to exercise upsell UI.",
  descriptionHtml: "<p>Dev-only fixture.</p>",
  tags: [],
  productType: "Accessories",
  availableForSale: true,
  featuredImage: { url: "/images/placeholders/bag.svg", altText: "Dev placeholder", width: 800, height: 800 },
  images: [{ url: "/images/placeholders/bag.svg", altText: "Dev placeholder", width: 800, height: 800 }],
  options: [{ name: "Title", values: ["Default Title"] }],
  variants: [{
    id: "gid://dev/ProductVariant/bag", title: "Default Title", availableForSale: true, quantityAvailable: 50,
    price: { amount: "7.00", currencyCode: cur }, compareAtPrice: null,
    selectedOptions: [{ name: "Title", value: "Default Title" }],
    image: { url: "/images/placeholders/bag.svg", altText: "Dev placeholder", width: 800, height: 800 },
  }],
  priceRange: { min: { amount: "7.00", currencyCode: cur }, max: { amount: "7.00", currencyCode: cur } },
  seo: {},
  metafields: {},
};

export const fixtureProducts = [fixtureUnderwear, fixtureWetBag];
export const fixtureCollections: Collection[] = [
  { id: "gid://dev/Collection/1", handle: "all", title: "Shop All", description: "Everything PottyBloom." },
];
