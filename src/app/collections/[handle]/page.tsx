import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection } from "@/lib/shopify";
import { ProductCard } from "@/components/product/ProductCard";

type Props = { params: Promise<{ handle: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const r = await getCollection(handle);
  return r ? { title: r.collection.title, description: r.collection.description || undefined, alternates: { canonical: `/collections/${handle}` } } : {};
}
export default async function CollectionPage({ params }: Props) {
  const { handle } = await params;
  const r = await getCollection(handle);
  if (!r) notFound();
  return (
    <div className="container-pb py-10 md:py-14">
      <h1 className="text-4xl">{r.collection.title}</h1>
      {r.collection.description && <p className="mt-3 max-w-2xl">{r.collection.description}</p>}
      {r.products.length === 0
        ? <p className="mt-10">New products are coming soon.</p>
        : <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">{r.products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}</div>}
    </div>
  );
}
