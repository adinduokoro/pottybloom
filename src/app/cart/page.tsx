"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { formatMoney } from "@/lib/format";

export default function CartPage() {
  const { cart, update, remove, checkout, loading, live } = useCart();
  const empty = !cart || cart.lines.length === 0;
  return (
    <div className="container-pb py-10 md:py-14">
      <h1 className="text-4xl">Your cart</h1>
      {empty ? (
        <div className="mt-8"><p>Your cart is empty.</p><Link href="/collections/all" className="btn btn-primary mt-5">Shop all</Link></div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <ul className="divide-y divide-sage/25 rounded-3xl bg-white px-5 ring-1 ring-sage/20">
            {cart.lines.map((l) => (
              <li key={l.id} className="flex gap-4 py-5">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">{l.merchandise.image && <Image src={l.merchandise.image.url} alt={l.merchandise.image.altText ?? l.merchandise.productTitle} fill sizes="96px" className="object-cover" />}</div>
                <div className="flex-1">
                  <Link href={`/products/${l.merchandise.productHandle}`} className="font-heading font-bold text-deep">{l.merchandise.productTitle}</Link>
                  <p className="text-sm">{l.merchandise.selectedOptions.filter((o) => o.value !== "Default Title").map((o) => o.value).join(" · ")}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <button aria-label="Decrease quantity" disabled={loading} onClick={() => update(l.id, l.quantity - 1)} className="grid size-11 place-items-center rounded-full border border-sage/40">−</button>
                    <span>{l.quantity}</span>
                    <button aria-label="Increase quantity" disabled={loading} onClick={() => update(l.id, l.quantity + 1)} className="grid size-11 place-items-center rounded-full border border-sage/40">+</button>
                    <button onClick={() => remove(l.id)} disabled={loading} className="ml-2 min-h-11 text-sm underline">Remove</button>
                  </div>
                </div>
                <p className="font-bold">{formatMoney(l.total)}</p>
              </li>
            ))}
          </ul>
          <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-sage/20">
            {cart.discounts.map((d, i) => <div key={i} className="mb-1 flex justify-between text-sm font-semibold text-deep"><span>{d.title}</span><span>−{formatMoney(d.amount)}</span></div>)}
            <div className="flex justify-between text-lg font-extrabold"><span>Subtotal</span><span>{formatMoney(cart.total)}</span></div>
            <p className="my-2 text-sm">Shipping and taxes calculated at checkout.</p>
            <button onClick={checkout} disabled={loading || !live} className="btn btn-primary w-full">Checkout</button>
            {!live && <p className="mt-2 text-xs">Dev mode: connect Shopify to enable checkout.</p>}
          </aside>
        </div>
      )}
    </div>
  );
}
