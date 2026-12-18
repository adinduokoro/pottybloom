import "server-only";
import { isLive, shopifyFetch } from "./client";
import * as Q from "./queries";
import { normalizeCart, normalizeProduct } from "./normalize";
import { fixtureCollections, fixtureProducts } from "./fixtures";
import type { Cart, Collection, LineInput, Policy, Product } from "./types";

export { isLive };
const REVALIDATE = 300;
/* eslint-disable @typescript-eslint/no-explicit-any */

/** Only products that can actually be bought are shown. */
const sellable = (p: Product) => p.availableForSale && p.variants.some((v) => v.availableForSale);

export async function getProduct(handle: string): Promise<Product | null> {
  if (!isLive) return fixtureProducts.find((p) => p.handle === handle) ?? null;
  const d = await shopifyFetch<any>(Q.PRODUCT_BY_HANDLE, { handle }, { revalidate: REVALIDATE });
  return d.product ? normalizeProduct(d.product) : null;
}

export async function getProducts(opts: { first?: number; query?: string; onlyAvailable?: boolean } = {}): Promise<Product[]> {
  const { first = 48, query, onlyAvailable = true } = opts;
  let list: Product[];
  if (!isLive) {
    list = fixtureProducts.filter((p) => !query || p.title.toLowerCase().includes(query.toLowerCase()));
  } else {
    const d = await shopifyFetch<any>(Q.PRODUCTS_LIST, { first, query, sortKey: query ? "RELEVANCE" : "BEST_SELLING" }, { revalidate: REVALIDATE });
    list = d.products.nodes.map(normalizeProduct);
  }
  return onlyAvailable ? list.filter(sellable) : list;
}

export async function getCollections(): Promise<Collection[]> {
  if (!isLive) return fixtureCollections;
  const d = await shopifyFetch<any>(Q.COLLECTIONS_LIST, {}, { revalidate: REVALIDATE });
  return d.collections.nodes;
}

export async function getCollection(handle: string): Promise<{ collection: Collection; products: Product[] } | null> {
  if (handle === "all") {
    return { collection: { id: "all", handle: "all", title: "Shop All", description: "Everything PottyBloom, in one place." }, products: await getProducts() };
  }
  if (!isLive) return null;
  const d = await shopifyFetch<any>(Q.COLLECTION_BY_HANDLE, { handle, first: 48 }, { revalidate: REVALIDATE });
  if (!d.collection) return null;
  const { products, ...collection } = d.collection;
  return { collection, products: products.nodes.map(normalizeProduct).filter(sellable) };
}

export async function getRecommendations(product: Product): Promise<Product[]> {
  if (!isLive) return fixtureProducts.filter((p) => p.id !== product.id && sellable(p));
  const d = await shopifyFetch<any>(Q.RECOMMENDATIONS, { productId: product.id }, { revalidate: REVALIDATE });
  return (d.productRecommendations ?? []).map(normalizeProduct).filter(sellable);
}

/** Upsell candidates for the cart drawer: configured collection, else best sellers. */
export async function getUpsells(): Promise<Product[]> {
  const handle = process.env.SHOPIFY_UPSELL_COLLECTION_HANDLE;
  if (handle) return (await getCollection(handle))?.products.slice(0, 8) ?? [];
  return (await getProducts({ first: 12 })).slice(0, 8);
}

export async function getPolicy(key: "privacyPolicy" | "refundPolicy" | "shippingPolicy" | "termsOfService"): Promise<Policy> {
  if (!isLive) return null;
  const d = await shopifyFetch<any>(Q.POLICIES, {}, { revalidate: 3600 });
  return d.shop?.[key] ?? null;
}

/* ---------------- Cart (live mode only; the dev cart lives in the browser) ---------------- */
async function run(query: string, variables: Record<string, unknown>, key: string): Promise<Cart> {
  const d = await shopifyFetch<any>(query, variables);
  const r = d[key];
  if (r.userErrors?.length) throw new Error(r.userErrors.map((e: any) => e.message).join("; "));
  if (!r.cart) throw new Error("Cart not found");
  return normalizeCart(r.cart);
}

export async function cartGet(id: string): Promise<Cart | null> {
  const d = await shopifyFetch<any>(Q.CART_GET, { id });
  return d.cart ? normalizeCart(d.cart) : null;
}
export const cartCreate = (lines: LineInput[]) =>
  run(Q.CART_CREATE, { lines: lines.map(({ merchandiseId, quantity }) => ({ merchandiseId, quantity })) }, "cartCreate");
export const cartAdd = (id: string, lines: LineInput[]) =>
  run(Q.CART_ADD, { id, lines: lines.map(({ merchandiseId, quantity }) => ({ merchandiseId, quantity })) }, "cartLinesAdd");
export const cartUpdate = (id: string, lines: { id: string; quantity: number }[]) =>
  run(Q.CART_UPDATE, { id, lines }, "cartLinesUpdate");
export const cartRemove = (id: string, lineIds: string[]) =>
  run(Q.CART_REMOVE, { id, lineIds }, "cartLinesRemove");
