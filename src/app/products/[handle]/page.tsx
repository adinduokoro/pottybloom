import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getRecommendations } from "@/lib/shopify";
import { bundleTiers, site } from "@/lib/config";
import { benefits, comparison, defaultProductSections as d, howItWorks, productFaq } from "@/content/copy";
import { formatMoney } from "@/lib/format";
import { ProductView } from "@/components/product/ProductView";
import { PriceRange, ProductCard } from "@/components/product/ProductCard";
import { Accordion } from "@/components/ui/Accordion";
import { ReviewsWidget } from "@/components/ui/Stars";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).handle);
  if (!p) return {};
  const title = p.seo.title || p.title;
  const description = p.seo.description || p.description.slice(0, 155);
  return {
    title, description, alternates: { canonical: `/products/${p.handle}` },
    openGraph: { title, description, type: "website", url: `/products/${p.handle}`, images: p.featuredImage ? [p.featuredImage.url] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).handle);
  if (!product) notFound();
  const related = (await getRecommendations(product).catch(() => [])).slice(0, 4);
  const m = product.metafields;
  const first = product.variants.find((v) => v.availableForSale) ?? product.variants[0];

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description,
    image: product.images.map((i) => i.url), brand: { "@type": "Brand", name: site.name }, sku: first?.id.split("/").pop(),
    offers: {
      "@type": "AggregateOffer", priceCurrency: product.priceRange.min.currencyCode,
      lowPrice: product.priceRange.min.amount, highPrice: product.priceRange.max.amount, offerCount: product.variants.length,
      availability: product.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/products/${product.handle}`,
    },
    // aggregateRating is deliberately omitted until a reviews provider supplies real data.
  };

  const sections = [
    { q: "Product details", a: <div className="prose-pb" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /> },
    { q: "Construction", a: m.construction ?? d.construction },
    { q: "How to use", a: m.usage_instructions ?? d.usage },
    { q: "Care instructions", a: m.care_instructions ?? d.care },
    { q: "Shipping & returns", a: <>{m.shipping_returns ?? d.shipping} <Link className="underline" href="/policies/shipping-policy">Shipping</Link> · <Link className="underline" href="/policies/refund-policy">Returns</Link></> },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-pb py-6 md:py-10">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link href="/" className="hover:underline">Home</Link> / <Link href="/collections/all" className="hover:underline">Shop</Link> / <span className="text-charcoal/70">{product.title}</span></nav>
        <ProductView product={product} tiers={bundleTiers}>
          <h1 className="text-3xl md:text-4xl">{product.title}</h1>
          <p className="mt-2 text-2xl font-extrabold text-charcoal"><PriceRange product={product} />{first?.compareAtPrice && <span className="ml-2 text-base font-normal text-charcoal/60 line-through">{formatMoney(first.compareAtPrice)}</span>}</p>
          <p className="mb-6 mt-3 text-charcoal/90">Thoughtfully designed to support every little step toward independence.</p>
          <ul className="mb-7 grid gap-2 text-[0.95rem]">
            {benefits.slice(0, 3).map((b) => <li key={b.title} className="flex gap-2"><span aria-hidden className="mt-0.5 text-deep">✓</span><span><strong>{b.title}.</strong> {b.body}</span></li>)}
          </ul>
        </ProductView>
      </div>

      <section className="bg-sage-tint section" aria-labelledby="why">
        <div className="container-pb">
          <h2 id="why" className="text-center text-3xl">Why parents choose training underwear</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => <div key={b.title} className="card p-6"><h3 className="text-lg">{b.title}</h3><p className="mt-2 text-[0.95rem]">{b.body}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section container-pb" aria-labelledby="how">
        <h2 id="how" className="text-center text-3xl">How it works</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {howItWorks.map((s) => <li key={s.n} className="rounded-3xl bg-peach-tint p-6"><span className="grid size-10 place-items-center rounded-full bg-deep font-heading font-bold text-white">{s.n}</span><h3 className="mt-4 text-xl">{s.title}</h3><p className="mt-2">{s.body}</p></li>)}
        </ol>
      </section>

      <section className="container-pb pb-14" aria-labelledby="details">
        <h2 id="details" className="mb-6 text-3xl">Details</h2>
        <Accordion items={sections} />
      </section>

      <section className="bg-cream-deep section" aria-labelledby="cmp">
        <div className="container-pb">
          <h2 id="cmp" className="text-center text-3xl">Training underwear vs. disposable diapers</h2>
          <div className="mt-8 overflow-x-auto rounded-3xl border border-sage/25 bg-white">
            <table className="w-full min-w-[34rem] text-left">
              <thead className="bg-sage-tint"><tr>{comparison.headers.map((h, i) => <th key={i} scope="col" className="p-4 font-heading text-deep">{h}</th>)}</tr></thead>
              <tbody>{comparison.rows.map((r) => <tr key={r[0]} className="border-t border-sage/20">{r.map((c, i) => i === 0 ? <th key={i} scope="row" className="p-4 font-bold">{c}</th> : <td key={i} className="p-4">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-sm">{comparison.note}</p>
        </div>
      </section>

      <section className="section container-pb" aria-labelledby="reviews">
        <h2 id="reviews" className="mb-6 text-3xl">Customer reviews</h2>
        <ReviewsWidget productId={product.id} handle={product.handle} />
        {site.reviewsProvider === "none" && <p className="rounded-2xl bg-white p-6">Reviews will appear here once your reviews app is connected. Only real, verified customer reviews are shown.</p>}
      </section>

      <section className="container-pb pb-14" aria-labelledby="faq">
        <h2 id="faq" className="mb-6 text-3xl">Frequently asked questions</h2>
        <Accordion items={productFaq} />
      </section>

      {related.length > 0 && (
        <section className="container-pb pb-20" aria-labelledby="rel">
          <h2 id="rel" className="mb-6 text-3xl">Pairs well with</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
      <div className="h-20 md:hidden" aria-hidden />
    </>
  );
}
