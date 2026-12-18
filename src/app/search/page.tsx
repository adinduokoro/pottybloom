import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/shopify";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = { title: "Search", robots: { index: false } };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const results = q ? await getProducts({ query: q }) : [];
  return (
    <div className="container-pb py-10 md:py-14">
      <h1 className="text-4xl">Search</h1>
      <form role="search" className="mt-6 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search products" className="min-h-12 flex-1 rounded-full border border-sage/40 bg-white px-5" />
        <button className="btn btn-primary !min-h-12">Search</button>
      </form>
      {q && <p className="mt-6" role="status">{results.length} result{results.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;</p>}
      {q && results.length === 0 && <p className="mt-2">Nothing found. Try another word, or <Link className="underline" href="/collections/all">browse everything</Link>.</p>}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">{results.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </div>
  );
}
