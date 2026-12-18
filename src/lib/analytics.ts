"use client";
import type { Product, Variant } from "./shopify/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { fbq?: (...a: any[]) => void; gtag?: (...a: any[]) => void; dataLayer?: any[] }
}

export const CONSENT_KEY = "pb_consent";
export const hasConsent = () => typeof window !== "undefined" && localStorage.getItem(CONSENT_KEY) === "granted";

const tail = (gid: string) => gid.split("/").pop() ?? gid;
/** Matches the Shopify Facebook & Instagram channel catalog id format, so pixel events match catalog items. */
export const metaContentId = (p: Product, v?: Variant) => `shopify_US_${tail(p.id)}_${v ? tail(v.id) : ""}`.replace(/_$/, "");

export type TrackEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "PageView";
export type Item = { product: Product; variant?: Variant; quantity?: number };

/**
 * Fire a standard e-commerce event to Meta Pixel + GA4 — only after consent and only if a pixel is loaded.
 * `Purchase` is intentionally NOT fired from the storefront: checkout is Shopify-hosted, so Purchase must come
 * from Shopify's customer-events pixel (Facebook & Instagram channel / Google & YouTube app) which only fires on a real order.
 */
export function track(event: TrackEvent, items: Item[] = [], eventId = crypto.randomUUID()) {
  if (!hasConsent()) return eventId;
  const value = items.reduce((s, i) => s + Number((i.variant?.price ?? i.product.priceRange.min).amount) * (i.quantity ?? 1), 0);
  const currency = (items[0]?.variant?.price ?? items[0]?.product.priceRange.min)?.currencyCode ?? "USD";
  if (window.fbq) {
    if (event === "PageView") window.fbq("track", "PageView", {}, { eventID: eventId });
    else
      window.fbq("track", event, {
        content_type: "product", content_ids: items.map((i) => metaContentId(i.product, i.variant)),
        contents: items.map((i) => ({ id: metaContentId(i.product, i.variant), quantity: i.quantity ?? 1 })),
        value, currency,
      }, { eventID: eventId });
  }
  if (window.gtag) {
    const ga = { ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", PageView: "page_view" }[event];
    window.gtag("event", ga, {
      currency, value,
      items: items.map((i) => ({ item_id: tail(i.product.id), item_variant: i.variant ? tail(i.variant.id) : undefined, item_name: i.product.title, quantity: i.quantity ?? 1, price: Number((i.variant?.price ?? i.product.priceRange.min).amount) })),
    });
  }
  return eventId;
}
