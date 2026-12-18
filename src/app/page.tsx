import Image from "next/image";
import Link from "next/link";
import { getCollections, getProduct, getProducts } from "@/lib/shopify";
import { challenges, site } from "@/lib/config";
import { benefits, comparison, howItWorks, productFaq } from "@/content/copy";
import { findOption } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { Accordion } from "@/components/ui/Accordion";
import { Newsletter } from "@/components/layout/Newsletter";

export default async function Home() {
  const [products, collections, hero] = await Promise.all([getProducts({ first: 8 }), getCollections(), getProduct(site.featuredProductHandle)]);
  const live = new Set(collections.map((c) => c.handle));
  // Only challenge categories whose Shopify collection exists (and has products) are shown.
  const cats = (await Promise.all(challenges.map(async (c) => {
    if (!live.has(c.collection)) return null;
    const { getCollection } = await import("@/lib/shopify");
    const r = await getCollection(c.collection);
    return r && r.products.length ? { ...c, image: r.collection.image ?? r.products[0].featuredImage } : null;
  }))).filter((c): c is NonNullable<typeof c> => c !== null);
  const patternOpt = hero && findOption(hero, "pattern");
  const patterns = patternOpt?.values.map((v) => ({ name: v, img: hero!.variants.find((x) => x.selectedOptions.some((o) => o.value === v))?.image })) ?? [];

  return (
    <>
      <section className="bg-peach-tint">
        <div className="container-pb grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
          <div>
            <p className="eyebrow">{site.tagline}</p>
            <h1 className="mt-3 text-4xl leading-[1.05] md:text-6xl">Less mess. More little victories.</h1>
            <p className="mt-4 max-w-lg text-lg">Thoughtfully designed potty-training essentials for every step toward independence.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={hero ? `/products/${hero.handle}` : "/collections/all"} className="btn btn-primary">Shop training underwear</Link>
              <Link href="#how" className="btn btn-secondary">How it works</Link>
            </div>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-cream md:rounded-[3rem]">
            {hero?.featuredImage && <Image src={hero.featuredImage.url} alt={hero.featuredImage.altText ?? hero.title} fill priority sizes="(min-width:768px) 540px, 100vw" className="object-cover" />}
          </div>
        </div>
      </section>

      <section className="section container-pb" aria-labelledby="featured">
        <p className="eyebrow">Shop</p>
        <h2 id="featured" className="mt-2 text-3xl md:text-4xl">Featured</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">{products.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}</div>
      </section>

      {cats.length > 0 && (
        <section className="bg-sage-tint section" aria-labelledby="cats">
          <div className="container-pb">
            <h2 id="cats" className="text-3xl md:text-4xl">What are you working on?</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cats.map((c) => (
                <Link key={c.collection} href={`/collections/${c.collection}`} className="card block p-6 hover:border-deep">
                  <h3 className="text-xl">{c.title}</h3><p className="mt-2 text-[0.95rem]">{c.blurb}</p><span className="mt-4 inline-block font-bold text-deep">Shop →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section container-pb" aria-labelledby="benefits">
        <h2 id="benefits" className="text-center text-3xl md:text-4xl">Made for real potty-training days</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => <div key={b.title} className="rounded-3xl bg-white p-6 ring-1 ring-sage/20"><h3 className="text-lg">{b.title}</h3><p className="mt-2 text-[0.95rem]">{b.body}</p></div>)}
        </div>
      </section>

      <section id="how" className="bg-cream-deep section scroll-mt-24" aria-labelledby="edu">
        <div className="container-pb">
          <h2 id="edu" className="text-center text-3xl md:text-4xl">Potty training, one little step at a time</h2>
          <p className="mx-auto mt-3 max-w-xl text-center">Every child learns at their own pace. Here&apos;s a gentle way to get started.</p>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {howItWorks.map((s) => <li key={s.n} className="card p-6"><span className="grid size-10 place-items-center rounded-full bg-deep font-heading font-bold text-white">{s.n}</span><h3 className="mt-4 text-xl">{s.title}</h3><p className="mt-2">{s.body}</p></li>)}
          </ol>
          {/* DEMO SLOT: replace with product demonstration photo/video. See docs/ASSET_REQUIREMENTS.md (home-demo.jpg). */}
          <div className="mt-8 grid aspect-[16/7] place-items-center rounded-3xl border-2 border-dashed border-sage/50 text-sm text-charcoal/70">DEV PLACEHOLDER · product demonstration image (home-demo.jpg)</div>
        </div>
      </section>

      {patterns.length > 0 && (
        <section className="section container-pb" aria-labelledby="pats">
          <h2 id="pats" className="text-3xl md:text-4xl">Pick their next print</h2>
          <div className="no-scrollbar -mx-5 mt-8 flex gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:px-0">
            {patterns.map((p) => (
              <Link key={p.name} href={`/products/${hero!.handle}`} className="w-40 shrink-0 md:w-auto">
                <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream-deep">{p.img && <Image src={p.img.url} alt={p.img.altText ?? p.name} fill sizes="(min-width:768px) 25vw, 160px" className="object-cover" />}</div>
                <p className="mt-2 text-center font-heading font-bold text-deep">{p.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {products.length > 4 && (
        <section className="section container-pb pt-0" aria-labelledby="more">
          <h2 id="more" className="text-3xl md:text-4xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">{products.slice(4, 8).map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      <section className="bg-sage-tint section" aria-labelledby="cmp">
        <div className="container-pb">
          <h2 id="cmp" className="text-center text-3xl md:text-4xl">Training underwear vs. disposable diapers</h2>
          <div className="mt-8 overflow-x-auto rounded-3xl bg-white ring-1 ring-sage/25">
            <table className="w-full min-w-[34rem] text-left">
              <thead className="bg-sage-tint"><tr>{comparison.headers.map((h, i) => <th key={i} scope="col" className="p-4 font-heading text-deep">{h}</th>)}</tr></thead>
              <tbody>{comparison.rows.map((r) => <tr key={r[0]} className="border-t border-sage/20">{r.map((c, i) => i === 0 ? <th key={i} scope="row" className="p-4">{c}</th> : <td key={i} className="p-4">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-sm">{comparison.note}</p>
        </div>
      </section>

      <section className="section container-pb" aria-labelledby="hfaq">
        <h2 id="hfaq" className="mb-8 text-center text-3xl md:text-4xl">Questions parents ask</h2>
        <div className="mx-auto max-w-3xl"><Accordion items={productFaq} /></div>
      </section>

      <section className="bg-peach-tint section text-center" aria-labelledby="nl">
        <div className="container-pb">
          <h2 id="nl" className="text-3xl">Little steps, in your inbox</h2>
          <p className="mx-auto mt-2 max-w-md">Potty-training tips and new arrivals. No spam.</p>
          <Newsletter large />
        </div>
      </section>
    </>
  );
}
