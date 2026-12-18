import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/shopify/types";
import { formatMoney, num } from "@/lib/format";

export function PriceRange({ product }: { product: Product }) {
  const { min, max } = product.priceRange;
  return <>{num(min) === num(max) ? formatMoney(min) : `From ${formatMoney(min)}`}</>;
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const img = product.featuredImage ?? product.images[0];
  const second = product.images[1];
  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream-deep">
        {img && <Image src={img.url} alt={img.altText ?? product.title} fill priority={priority} sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-opacity duration-300 group-hover:opacity-0 md:group-hover:opacity-100" />}
        {second && <Image src={second.url} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="hidden object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />}
      </div>
      <h3 className="mt-3 text-base leading-snug md:text-lg">{product.title}</h3>
      <p className="mt-1 font-bold"><PriceRange product={product} /></p>
    </Link>
  );
}
