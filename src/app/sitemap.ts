import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/shopify";
import { site } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections] = await Promise.all([getProducts({ first: 250 }).catch(() => []), getCollections().catch(() => [])]);
  const u = (p: string) => `${site.url}${p}`;
  return [
    ...["", "/collections/all", "/about", "/contact", "/faq", "/track", "/policies/shipping-policy", "/policies/refund-policy", "/policies/privacy-policy", "/policies/terms-of-service"].map((p) => ({ url: u(p) })),
    ...collections.filter((c) => c.handle !== "all").map((c) => ({ url: u(`/collections/${c.handle}`) })),
    ...products.map((p) => ({ url: u(`/products/${p.handle}`) })),
  ];
}
