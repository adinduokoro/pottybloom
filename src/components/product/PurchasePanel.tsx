"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product, Variant } from "@/lib/shopify/types";
import { findOption, formatMoney, num, savings } from "@/lib/format";
import { useCart } from "@/components/cart/CartProvider";
import { SizeGuideButton } from "./SizeGuide";
import { track } from "@/lib/analytics";

export type Tier = { id: string; name: string; quantity: number; label?: string };
type Slot = { pattern?: string; size?: string };

const matches = (v: Variant, sel: Record<string, string | undefined>) =>
  Object.entries(sel).every(([k, val]) => !val || v.selectedOptions.some((o) => o.name === k && o.value === val));

/**
 * Reusable purchase UI.
 *  - Products with Pattern/Size options + `tiers` → bundle builder (pick N pairs, each with pattern & size).
 *  - Any other product → plain option selectors + quantity.
 * All prices/savings come from Shopify variants (price, compareAtPrice). Nothing is invented here.
 */
export function PurchasePanel({ product, tiers, onPatternFocus }: { product: Product; tiers?: Tier[]; onPatternFocus?: (url?: string) => void }) {
  const patternOpt = findOption(product, "pattern");
  const sizeOpt = findOption(product, "size");
  const bundleMode = Boolean(tiers?.length && (patternOpt || sizeOpt) && product.options.every((o) => o === patternOpt || o === sizeOpt));
  return bundleMode
    ? <BundleBuilder product={product} tiers={tiers!} patternName={patternOpt?.name} sizeName={sizeOpt?.name} sizes={sizeOpt?.values ?? []} patterns={patternOpt?.values ?? []} onPatternFocus={onPatternFocus} />
    : <SimpleOptions product={product} />;
}

/* ------------------------------------------------------------------ bundle builder */
function BundleBuilder({ product, tiers, patternName, sizeName, sizes, patterns, onPatternFocus }: {
  product: Product; tiers: Tier[]; patternName?: string; sizeName?: string; sizes: string[]; patterns: string[]; onPatternFocus?: (u?: string) => void;
}) {
  const { add, loading, error } = useCart();
  const [tierId, setTierId] = useState(tiers[0].id);
  const [qty, setQty] = useState(1);
  const [slots, setSlots] = useState<Slot[]>([{}]);
  const [showErr, setShowErr] = useState(false);
  const tier = tiers.find((t) => t.id === tierId)!;
  const n = tier.quantity;

  useEffect(() => { track("ViewContent", [{ product }]); }, [product]);

  const patternAvailable = (p: string, size?: string) =>
    product.variants.some((v) => v.availableForSale && matches(v, { [patternName ?? ""]: p, [sizeName ?? ""]: size }));
  const sizeAvailable = (s: string) => product.variants.some((v) => v.availableForSale && matches(v, { [sizeName ?? ""]: s }));
  const swatch = (p: string) => product.variants.find((v) => matches(v, { [patternName ?? ""]: p }))?.image ?? product.featuredImage;

  // Keep slot count in sync with tier; pre-fill new slots with distinct in-stock patterns (editable).
  const slotList = useMemo(() => {
    const out: Slot[] = [];
    const defSize = slots[0]?.size;
    for (let i = 0; i < n; i++) {
      const s = slots[i] ?? {};
      let pattern = s.pattern;
      if (!pattern && patterns.length) {
        const avail = patterns.filter((p) => patternAvailable(p, defSize));
        pattern = avail[i % Math.max(avail.length, 1)] ?? patterns[0];
      }
      out.push({ pattern, size: s.size ?? defSize });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots, n]);

  const setSlot = (i: number, patch: Slot) => { const next = [...slotList]; next[i] = { ...next[i], ...patch }; setSlots(next); };
  const setAllSizes = (size: string) => setSlots(slotList.map((s) => ({ ...s, size })));

  const resolved = slotList.map((s) => product.variants.find((v) => matches(v, { [patternName ?? ""]: s.pattern, [sizeName ?? ""]: s.size })));
  const incomplete = slotList.some((s, i) => (sizeName && !s.size) || (patternName && !s.pattern) || !resolved[i]);
  const mult = n === 1 ? qty : 1;

  // Stock check: count of each variant requested vs Shopify quantityAvailable.
  const counts = new Map<string, number>();
  resolved.forEach((v) => v && counts.set(v.id, (counts.get(v.id) ?? 0) + mult));
  const overStock = [...counts].some(([id, c]) => {
    const v = product.variants.find((x) => x.id === id)!;
    return !v.availableForSale || (v.quantityAvailable != null && c > v.quantityAvailable);
  });

  const valid = resolved.filter(Boolean) as Variant[];
  const total = valid.reduce((s, v) => s + num(v.price) * mult, 0);
  const saved = valid.reduce((s, v) => s + savings(v, mult), 0);
  const pairs = n * mult;
  const currency = product.priceRange.min.currencyCode;

  async function submit() {
    if (incomplete) { setShowErr(true); document.getElementById("pb-size")?.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    if (overStock) return;
    const lines = [...counts].map(([id, quantity]) => {
      const v = product.variants.find((x) => x.id === id)!;
      return { merchandiseId: id, quantity, snapshot: { id, title: v.title, selectedOptions: v.selectedOptions, productHandle: product.handle, productTitle: product.title, image: v.image ?? product.featuredImage, unitPrice: v.price } };
    });
    await add(lines, lines.map(() => ({ product })));
  }

  const cta = incomplete ? (sizeName && slotList.some((s) => !s.size) ? "Select a size" : "Select options") : overStock ? "Not enough in stock" : `Add to cart · ${formatMoney(total, currency)}`;
  const [ctaRef, stuck] = useCtaOutOfView();

  return (
    <div>
      {/* 1. Size */}
      {sizeName && (
        <fieldset id="pb-size" className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <legend className="font-heading font-bold text-deep">1. Choose size{slotList[0].size ? `: ${slotList[0].size}` : ""}</legend>
            <SizeGuideButton notes={product.metafields.size_notes} />
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const ok = sizeAvailable(s); const on = slotList.every((x) => x.size === s);
              return (
                <button key={s} type="button" disabled={!ok} aria-pressed={on} onClick={() => { setAllSizes(s); setShowErr(false); }}
                  className={`min-h-12 min-w-16 rounded-full border-2 px-5 font-heading font-bold ${on ? "border-deep bg-deep text-white" : "border-sage/50 bg-white text-deep"} ${ok ? "" : "line-through opacity-40"}`}>
                  {s}{!ok && <span className="sr-only"> (sold out)</span>}
                </button>
              );
            })}
          </div>
          {showErr && !slotList[0].size && <p role="alert" className="mt-2 text-sm font-semibold text-[#9a3b26]">Please choose a size.</p>}
        </fieldset>
      )}

      {/* 2. Pack */}
      {tiers.length > 1 && (
        <fieldset className="mb-6">
          <legend className="mb-2 font-heading font-bold text-deep">{sizeName ? "2." : "1."} Choose your pack</legend>
          <div className="grid gap-2.5">
            {tiers.map((t) => {
              const on = t.id === tierId;
              return (
                <label key={t.id} className={`relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 ${on ? "border-deep ring-2 ring-deep/15" : "border-sage/30"}`}>
                  <input type="radio" name="tier" className="sr-only" checked={on} onChange={() => setTierId(t.id)} />
                  <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${on ? "border-deep" : "border-sage/50"}`}>{on && <span className="size-3 rounded-full bg-deep" />}</span>
                  <span className="flex-1">
                    <span className="block font-heading font-bold text-deep">{t.name}</span>
                    <span className="text-sm text-charcoal/80">{t.quantity} {t.quantity === 1 ? "pair" : "pairs"}</span>
                  </span>
                  <TierPrice product={product} t={t} selectedSize={slotList[0].size} />
                  {t.label && <span className="absolute -top-2.5 right-4 rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-extrabold text-charcoal">{t.label}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* 3. Patterns per pair */}
      {patternName && (
        <fieldset className="mb-6">
          <legend className="mb-2 font-heading font-bold text-deep">{[sizeName, tiers.length > 1].filter(Boolean).length + 1}. Pick {n === 1 ? "a pattern" : "your patterns"}</legend>
          <div className="space-y-4">
            {slotList.map((s, i) => (
              <div key={i}>
                {n > 1 && (
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-bold">Pair {i + 1}: <span className="font-normal">{s.pattern}</span></span>
                    {sizeName && sizes.length > 1 && (
                      <label className="flex items-center gap-1.5">
                        <span className="sr-only">Size for pair {i + 1}</span>
                        <select value={s.size ?? ""} onChange={(e) => setSlot(i, { size: e.target.value })} className="min-h-9 rounded-full border border-sage/40 bg-white px-3 text-sm">
                          <option value="" disabled>Size</option>
                          {sizes.map((z) => <option key={z} value={z}>{z}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                )}
                {n === 1 && <p className="mb-1.5 text-sm font-bold">{s.pattern}</p>}
                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar" role="radiogroup" aria-label={`Pattern for pair ${i + 1}`}>
                  {patterns.map((p) => {
                    const ok = patternAvailable(p, s.size); const on = s.pattern === p; const im = swatch(p);
                    return (
                      <button key={p} type="button" role="radio" aria-checked={on} aria-label={`${p}${ok ? "" : " (sold out in this size)"}`} disabled={!ok}
                        onClick={() => { setSlot(i, { pattern: p }); onPatternFocus?.(im?.url); }}
                        className={`relative size-16 shrink-0 overflow-hidden rounded-2xl border-[3px] ${on ? "border-deep" : "border-transparent ring-1 ring-sage/30"} ${ok ? "" : "opacity-40"}`}>
                        {im && <Image src={im.url} alt="" fill sizes="64px" className="object-cover" />}
                        {!ok && <span aria-hidden className="absolute inset-0 grid place-items-center bg-white/60 text-[10px] font-extrabold">SOLD OUT</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {n === 1 && <QtyStepper qty={qty} setQty={setQty} />}

      {/* Summary */}
      <div className="mb-4 rounded-2xl bg-sage-tint p-4 text-sm" aria-live="polite">
        <div className="flex items-baseline justify-between"><span className="font-bold">{tier.name} · {pairs} {pairs === 1 ? "pair" : "pairs"}</span><span className="text-xl font-extrabold">{valid.length ? formatMoney(total, currency) : "—"}</span></div>
        {valid.length > 0 && pairs > 1 && <p className="mt-1">{formatMoney(total / pairs, currency)} per pair</p>}
        {saved > 0 && <p className="mt-1 font-bold text-deep">You save {formatMoney(saved, currency)}</p>}
        <ul className="mt-2 space-y-0.5 text-charcoal/85">
          {slotList.map((s, i) => <li key={i}>{n > 1 ? `Pair ${i + 1}: ` : ""}{[s.pattern, s.size && `Size ${s.size}`].filter(Boolean).join(" · ") || "Choose options"}</li>)}
        </ul>
      </div>

      {error && <p role="alert" className="mb-3 rounded-xl bg-peach-tint px-3 py-2 text-sm text-[#7a2f1d]">{error}</p>}
      <button ref={ctaRef} id="pb-add" onClick={submit} disabled={loading || (!incomplete && overStock)} className="btn btn-primary w-full !min-h-14 !text-lg">
        {loading ? "Adding…" : cta}
      </button>
      <StickyBar show={stuck} label={loading ? "Adding…" : cta} onClick={submit} disabled={loading || (!incomplete && overStock)} />
      <p className="mt-2 text-center text-xs text-charcoal/75">Secure checkout on Shopify. Discounts, if any, appear in your cart.</p>
    </div>
  );
}

function TierPrice({ product, t, selectedSize }: { product: Product; t: Tier; selectedSize?: string }) {
  const sizeName = findOption(product, "size")?.name;
  const base = product.variants.find((v) => v.availableForSale && (!selectedSize || !sizeName || matches(v, { [sizeName]: selectedSize }))) ?? product.variants[0];
  const total = num(base.price) * t.quantity;
  const cmp = num(base.compareAtPrice) * t.quantity;
  return (
    <span className="text-right">
      <span className="block font-extrabold">{formatMoney(total, base.price.currencyCode)}</span>
      {t.quantity > 1 && <span className="block text-xs text-charcoal/75">{formatMoney(total / t.quantity, base.price.currencyCode)}/pair</span>}
      {cmp > total && <span className="block text-xs text-charcoal/60 line-through">{formatMoney(cmp, base.price.currencyCode)}</span>}
    </span>
  );
}

function QtyStepper({ qty, setQty }: { qty: number; setQty: (n: number) => void }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <span className="font-heading font-bold text-deep" id="qty-l">Quantity</span>
      <div role="group" aria-labelledby="qty-l" className="flex items-center rounded-full border-2 border-sage/40 bg-white">
        <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="grid size-12 place-items-center text-xl">−</button>
        <output className="w-8 text-center font-bold" aria-live="polite">{qty}</output>
        <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className="grid size-12 place-items-center text-xl">+</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ generic products */
function SimpleOptions({ product }: { product: Product }) {
  const { add, loading, error } = useCart();
  const real = product.options.filter((o) => !(o.values.length === 1 && o.values[0] === "Default Title"));
  const [sel, setSel] = useState<Record<string, string>>(() => {
    const first = product.variants.find((v) => v.availableForSale) ?? product.variants[0];
    return real.length === 1 ? { [real[0].name]: first.selectedOptions.find((o) => o.name === real[0].name)!.value } : {};
  });
  const [qty, setQty] = useState(1);
  useEffect(() => { track("ViewContent", [{ product }]); }, [product]);
  const variant = product.variants.find((v) => real.every((o) => sel[o.name]) && matches(v, sel)) ?? (real.length === 0 ? product.variants[0] : undefined);
  const ok = variant?.availableForSale;
  const total = variant ? num(variant.price) * qty : 0;
  const cta = !variant ? "Select options" : !ok ? "Sold out" : `Add to cart · ${formatMoney(total, variant.price.currencyCode)}`;
  async function submit() {
    if (!variant || !ok) return;
    await add([{ merchandiseId: variant.id, quantity: qty, snapshot: { id: variant.id, title: variant.title, selectedOptions: variant.selectedOptions, productHandle: product.handle, productTitle: product.title, image: variant.image ?? product.featuredImage, unitPrice: variant.price } }], [{ product }]);
  }
  const [ctaRef, stuck] = useCtaOutOfView();
  return (
    <div>
      {real.map((o) => (
        <fieldset key={o.name} className="mb-5">
          <legend className="mb-2 font-heading font-bold text-deep">{o.name}{sel[o.name] ? `: ${sel[o.name]}` : ""}</legend>
          <div className="flex flex-wrap gap-2">
            {o.values.map((val) => {
              const avail = product.variants.some((v) => v.availableForSale && matches(v, { ...sel, [o.name]: val }));
              const on = sel[o.name] === val;
              return <button key={val} type="button" aria-pressed={on} onClick={() => setSel({ ...sel, [o.name]: val })} className={`min-h-12 rounded-full border-2 px-5 font-heading font-bold ${on ? "border-deep bg-deep text-white" : "border-sage/50 bg-white text-deep"} ${avail ? "" : "line-through opacity-50"}`}>{val}</button>;
            })}
          </div>
        </fieldset>
      ))}
      <QtyStepper qty={qty} setQty={setQty} />
      {error && <p role="alert" className="mb-3 rounded-xl bg-peach-tint px-3 py-2 text-sm text-[#7a2f1d]">{error}</p>}
      <button ref={ctaRef} id="pb-add" onClick={submit} disabled={loading || !ok} className="btn btn-primary w-full !min-h-14 !text-lg">{loading ? "Adding…" : cta}</button>
      <StickyBar show={stuck} label={loading ? "Adding…" : cta} onClick={submit} disabled={loading || !ok} />
    </div>
  );
}

/* ------------------------------------------------------------------ sticky mobile bar */
/** Tracks whether the main CTA has scrolled above the viewport (then the sticky bar slides in on phones). */
function useCtaOutOfView() {
  const ref = useRef<HTMLButtonElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, show] as const;
}

function StickyBar({ show, label, price, onClick, disabled }: { show: boolean; label: string; price?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <div aria-hidden={!show} inert={!show} className={`fixed inset-x-0 bottom-0 z-30 border-t border-sage/25 bg-cream/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}>
      <button onClick={onClick} disabled={disabled} className="btn btn-primary w-full !min-h-13">{label}</button>
      {price ? <span className="sr-only">{price}</span> : null}
    </div>
  );
}
