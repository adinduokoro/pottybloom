"use client";
import Link from "next/link";
import { useState } from "react";
import { nav } from "@/lib/config";
import { useCart } from "@/components/cart/CartProvider";
import { Dialog, CloseButton } from "@/components/ui/Dialog";
import { Logo } from "@/components/ui/Logo";

const Icon = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export function Header() {
  const [menu, setMenu] = useState(false);
  const { cart, openCart } = useCart();
  const count = cart?.totalQuantity ?? 0;
  return (
    <header className="sticky top-0 z-40 border-b border-sage/20 bg-cream/95 backdrop-blur">
      <div className="container-pb flex h-16 items-center justify-between gap-3 md:h-20">
        <div className="flex flex-1 items-center md:hidden">
          <button aria-label="Open menu" onClick={() => setMenu(true)} className="grid size-11 place-items-center rounded-full text-deep hover:bg-sage-tint">
            <Icon d="M4 7h16M4 12h16M4 17h16" />
          </button>
        </div>
        <Link href="/" aria-label="PottyBloom home" className="shrink-0"><Logo className="h-12 w-auto md:h-[3.75rem]" /></Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center gap-7 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="font-heading text-[0.95rem] font-bold text-deep hover:underline underline-offset-8 decoration-peach decoration-2">{n.label}</Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end gap-1 md:flex-none">
          <Link href="/search" aria-label="Search" className="grid size-11 place-items-center rounded-full text-deep hover:bg-sage-tint"><Icon d="M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3" /></Link>
          <button onClick={openCart} aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`} className="relative grid size-11 place-items-center rounded-full text-deep hover:bg-sage-tint">
            <Icon d="M6 7h12l-1 13H7L6 7zM9 7a3 3 0 016 0" />
            {count > 0 && <span className="absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[11px] font-extrabold leading-5 text-charcoal">{count}</span>}
          </button>
        </div>
      </div>
      <Dialog open={menu} onClose={() => setMenu(false)} label="Menu" side="left">
        <div className="flex items-center justify-between border-b border-sage/20 px-4 py-2">
          <Logo className="h-12 w-auto" /><CloseButton onClick={() => setMenu(false)} />
        </div>
        <nav aria-label="Mobile" className="flex flex-col p-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="rounded-2xl px-4 py-4 font-heading text-lg font-bold text-deep hover:bg-sage-tint">{n.label}</Link>
          ))}
          <Link href="/search" onClick={() => setMenu(false)} className="rounded-2xl px-4 py-4 font-heading text-lg font-bold text-deep hover:bg-sage-tint">Search</Link>
          <Link href="/contact" onClick={() => setMenu(false)} className="rounded-2xl px-4 py-4 font-heading text-lg font-bold text-deep hover:bg-sage-tint">Contact Us</Link>
        </nav>
      </Dialog>
    </header>
  );
}
