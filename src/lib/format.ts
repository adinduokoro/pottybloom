import type { Money, Product, Variant } from "./shopify/types";
import { optionNames } from "./config";

export function formatMoney(m: Money | number, currency = "USD"): string {
  const amount = typeof m === "number" ? m : Number(m.amount);
  const cur = typeof m === "number" ? currency : m.currencyCode;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(amount);
}
export const num = (m?: Money | null) => (m ? Number(m.amount) : 0);

export function findOption(product: Product, kind: keyof typeof optionNames) {
  return product.options.find((o) => optionNames[kind].includes(o.name.toLowerCase()));
}
export function variantOption(v: Variant, name?: string) {
  return v.selectedOptions.find((o) => o.name === name)?.value;
}
export function savings(v: Variant, qty = 1) {
  const cmp = num(v.compareAtPrice);
  const price = num(v.price);
  return cmp > price ? (cmp - price) * qty : 0;
}
