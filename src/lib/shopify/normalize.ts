import type { Cart, CartLine, Money, Product } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function normalizeProduct(p: any): Product {
  return {
    id: p.id, handle: p.handle, title: p.title,
    description: p.description ?? "", descriptionHtml: p.descriptionHtml ?? "",
    vendor: p.vendor, productType: p.productType, tags: p.tags ?? [],
    availableForSale: p.availableForSale,
    featuredImage: p.featuredImage,
    images: p.images?.nodes ?? [],
    options: p.options ?? [],
    variants: p.variants?.nodes ?? [],
    priceRange: { min: p.priceRange.minVariantPrice, max: p.priceRange.maxVariantPrice },
    seo: p.seo ?? {},
    metafields: Object.fromEntries(
      (p.metafields ?? []).filter(Boolean).map((m: any) => [m.key, m.value]),
    ),
  };
}

const zero = (c: string): Money => ({ amount: "0.0", currencyCode: c });

export function normalizeCart(c: any): Cart {
  const cur = c.cost.totalAmount.currencyCode;
  const discounts: Cart["discounts"] = [];
  const push = (d: any) => {
    const amt = Number(d.discountedAmount.amount);
    if (amt > 0) discounts.push({ title: d.title ?? d.code ?? "Discount", amount: d.discountedAmount });
  };
  (c.discountAllocations ?? []).forEach(push);
  const lines: CartLine[] = (c.lines?.nodes ?? []).map((l: any) => {
    const lineDiscounts: CartLine["discounts"] = [];
    (l.discountAllocations ?? []).forEach((d: any) => {
      push(d);
      if (Number(d.discountedAmount.amount) > 0)
        lineDiscounts.push({ title: d.title ?? d.code ?? "Discount", amount: d.discountedAmount });
    });
    const cmp = l.cost.compareAtAmountPerQuantity;
    return {
      id: l.id, quantity: l.quantity,
      merchandise: {
        id: l.merchandise.id, title: l.merchandise.title,
        selectedOptions: l.merchandise.selectedOptions,
        productHandle: l.merchandise.product.handle,
        productTitle: l.merchandise.product.title,
        image: l.merchandise.image,
        unitPrice: l.cost.amountPerQuantity,
      },
      total: l.cost.totalAmount,
      compareAtTotal: cmp ? { amount: String(Number(cmp.amount) * l.quantity), currencyCode: cmp.currencyCode } : null,
      discounts: lineDiscounts,
    };
  });
  return {
    id: c.id, checkoutUrl: c.checkoutUrl, totalQuantity: c.totalQuantity, lines,
    subtotal: c.cost.subtotalAmount ?? zero(cur), total: c.cost.totalAmount, discounts,
  };
}
