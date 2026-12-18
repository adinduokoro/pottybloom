"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { Dialog, CloseButton } from "@/components/ui/Dialog";
import { formatMoney, num } from "@/lib/format";
import { site } from "@/lib/config";
import type { CartLine } from "@/lib/shopify/types";

function Line({ line }: { line: CartLine }) {
  const { update, remove, loading, closeCart } = useCart();
  const m = line.merchandise;
  const opts = m.selectedOptions.filter((o) => o.value !== "Default Title");
  return (
    <li className="flex gap-3 py-4">
      <Link href={`/products/${m.productHandle}`} onClick={closeCart} className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">
        {m.image && <Image src={m.image.url} alt={m.image.altText ?? m.productTitle} fill sizes="80px" className="object-cover" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2">
          <p className="font-heading text-[0.95rem] font-bold leading-snug text-deep">{m.productTitle}</p>
          <button onClick={() => remove(line.id)} disabled={loading} aria-label={`Remove ${m.productTitle}`} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-charcoal/70 hover:bg-sage-tint">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /></svg>
          </button>
        </div>
        {opts.length > 0 && <p className="text-sm text-charcoal/80">{opts.map((o) => o.value).join(" · ")}</p>}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-full border border-sage/40 bg-white">
            <button aria-label="Decrease quantity" disabled={loading} onClick={() => update(line.id, line.quantity - 1)} className="grid size-10 place-items-center text-lg">−</button>
            <span className="w-7 text-center text-sm font-bold" aria-live="polite">{line.quantity}</span>
            <button aria-label="Increase quantity" disabled={loading} onClick={() => update(line.id, line.quantity + 1)} className="grid size-10 place-items-center text-lg">+</button>
          </div>
          <div className="text-right">
            {line.compareAtTotal && num(line.compareAtTotal) > num(line.total) && <span className="mr-2 text-sm text-charcoal/60 line-through">{formatMoney(line.compareAtTotal)}</span>}
            <span className="font-bold">{formatMoney(line.total)}</span>
          </div>
        </div>
      </div>
    </li>
  );
}

function ShippingBar({ subtotal, currency }: { subtotal: number; currency: string }) {
  const t = site.freeShippingThreshold;
  if (!t) return null;
  const left = Math.max(0, t - subtotal);
  return (
    <div className="border-b border-sage/20 bg-sage-tint px-5 py-3">
      <p className="text-sm font-bold text-deep">{left > 0 ? `You're ${formatMoney(left, currency)} away from free shipping` : "You've unlocked free shipping"}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={t} aria-valuenow={Math.min(subtotal, t)} aria-label="Free shipping progress">
        <div className="h-full rounded-full bg-deep transition-all" style={{ width: `${Math.min(100, (subtotal / t) * 100)}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { cart, open, closeCart, loading, error, upsells, add, checkout, live } = useCart();
  const empty = !cart || cart.lines.length === 0;
  const inCart = new Set(cart?.lines.map((l) => l.merchandise.productHandle));
  const suggestions = upsells.filter((p) => !inCart.has(p.handle)).slice(0, 3);
  const cur = cart?.total.currencyCode ?? "USD";

  return (
    <Dialog open={open} onClose={closeCart} label="Shopping cart" side="right">
      <div className="flex items-center justify-between border-b border-sage/20 px-5 py-2">
        <h2 className="text-xl">Your cart{cart && cart.totalQuantity > 0 ? ` (${cart.totalQuantity})` : ""}</h2>
        <CloseButton onClick={closeCart} label="Close cart" />
      </div>
      {!empty && <ShippingBar subtotal={num(cart.subtotal)} currency={cur} />}
      <div className="flex-1 overflow-y-auto px-5" aria-busy={loading}>
        {empty ? (
          <div className="py-14 text-center">
            <p className="font-heading text-xl font-bold text-deep">Your cart is empty</p>
            <p className="mt-2 text-charcoal/80">Let&apos;s find something for your little one.</p>
            <Link href="/collections/all" onClick={closeCart} className="btn btn-primary mt-6">Shop all</Link>
          </div>
        ) : (
          <ul className="divide-y divide-sage/20">{cart.lines.map((l) => <Line key={l.id} line={l} />)}</ul>
        )}
        {suggestions.length > 0 && (
          <section className="border-t border-sage/20 py-5" aria-label="You might also need">
            <h3 className="mb-3 text-base">{empty ? "Popular picks" : "Complete the set"}</h3>
            <ul className="space-y-3">
              {suggestions.map((p) => {
                const v = p.variants.find((x) => x.availableForSale)!;
                const simple = p.variants.length === 1;
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                      {p.featuredImage && <Image src={p.featuredImage.url} alt={p.featuredImage.altText ?? p.title} fill sizes="64px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{p.title}</p>
                      <p className="text-sm">{formatMoney(v.price)}</p>
                    </div>
                    {simple ? (
                      <button disabled={loading} className="btn btn-secondary !min-h-11 !px-4 !text-sm" onClick={() => add([{ merchandiseId: v.id, quantity: 1, snapshot: { id: v.id, title: v.title, selectedOptions: v.selectedOptions, productHandle: p.handle, productTitle: p.title, image: v.image ?? p.featuredImage, unitPrice: v.price } }], [{ product: p }])}>Add</button>
                    ) : (
                      <Link href={`/products/${p.handle}`} onClick={closeCart} className="btn btn-secondary !min-h-11 !px-4 !text-sm">Choose</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      {!empty && (
        <div className="border-t border-sage/25 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          {error && <p role="alert" className="mb-3 rounded-xl bg-peach-tint px-3 py-2 text-sm text-[#7a2f1d]">{error}</p>}
          {cart.discounts.map((d, i) => (
            <div key={i} className="mb-1 flex justify-between text-sm font-semibold text-deep"><span>{d.title}</span><span>−{formatMoney(d.amount)}</span></div>
          ))}
          <div className="flex items-baseline justify-between">
            <span className="font-heading font-bold text-deep">Subtotal</span>
            <span className="text-xl font-extrabold">{formatMoney(cart.total)}</span>
          </div>
          <p className="mb-3 text-xs text-charcoal/75">Shipping and taxes calculated at checkout.</p>
          <button onClick={checkout} disabled={loading || !live} className="btn btn-primary w-full">
            {loading ? "Updating…" : "Checkout"}
          </button>
          {!live && <p className="mt-2 text-center text-xs text-charcoal/70">Dev mode: connect Shopify to enable checkout.</p>}
        </div>
      )}
    </Dialog>
  );
}
