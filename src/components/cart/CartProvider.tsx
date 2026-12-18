"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Cart, CartLine, LineInput, Product } from "@/lib/shopify/types";
import { track } from "@/lib/analytics";

type Ctx = {
  cart: Cart | null; open: boolean; loading: boolean; error: string | null; live: boolean; upsells: Product[];
  openCart: () => void; closeCart: () => void;
  add: (lines: LineInput[], source?: { product: Product }[]) => Promise<boolean>;
  update: (lineId: string, qty: number) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
  checkout: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

const ID_KEY = "pb_cart_id";
const DEV_KEY = "pb_dev_cart";

async function api<T>(body: unknown): Promise<T> {
  const r = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "Something went wrong");
  return j;
}

function devTotals(lines: CartLine[]): Cart {
  const cur = lines[0]?.merchandise.unitPrice.currencyCode ?? "USD";
  const sum = lines.reduce((s, l) => s + Number(l.merchandise.unitPrice.amount) * l.quantity, 0);
  const money = { amount: sum.toFixed(2), currencyCode: cur };
  return {
    id: "dev", checkoutUrl: "", lines: lines.map((l) => ({ ...l, total: { amount: (Number(l.merchandise.unitPrice.amount) * l.quantity).toFixed(2), currencyCode: cur } })),
    totalQuantity: lines.reduce((s, l) => s + l.quantity, 0), subtotal: money, total: money, discounts: [],
  };
}

export function CartProvider({ live, upsells, children }: { live: boolean; upsells: Product[]; children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef<string | null>(null);

  // Rehydrate on load so the cart persists across navigation and refreshes.
  useEffect(() => {
    (async () => {
      try {
        if (live) {
          const id = localStorage.getItem(ID_KEY);
          if (!id) return;
          idRef.current = id;
          const { cart } = await api<{ cart: Cart | null }>({ action: "get", cartId: id });
          if (cart) setCart(cart); else localStorage.removeItem(ID_KEY);
        } else {
          const raw = localStorage.getItem(DEV_KEY);
          if (raw) setCart(devTotals(JSON.parse(raw)));
        }
      } catch { /* non-fatal: start with an empty cart */ }
    })();
  }, [live]);

  const persistDev = (c: Cart) => { localStorage.setItem(DEV_KEY, JSON.stringify(c.lines)); setCart(c); };

  const run = useCallback(async (fn: () => Promise<void>) => {
    setLoading(true); setError(null);
    try { await fn(); return true; }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please try again."); return false; }
    finally { setLoading(false); }
  }, []);

  const add: Ctx["add"] = useCallback((lines, source) => run(async () => {
    if (live) {
      const { cart } = await api<{ cart: Cart }>({ action: "add", cartId: idRef.current ?? undefined, lines: lines.map(({ merchandiseId, quantity }) => ({ merchandiseId, quantity })) });
      idRef.current = cart.id; localStorage.setItem(ID_KEY, cart.id); setCart(cart);
    } else {
      const cur = [...(cart?.lines ?? [])];
      for (const l of lines) {
        if (!l.snapshot) throw new Error("Missing product data");
        const ex = cur.find((x) => x.merchandise.id === l.merchandiseId);
        if (ex) ex.quantity += l.quantity;
        else cur.push({ id: `dev-${l.merchandiseId}`, quantity: l.quantity, merchandise: l.snapshot, total: l.snapshot.unitPrice, discounts: [] });
      }
      persistDev(devTotals(cur));
    }
    setOpen(true);
    if (source) track("AddToCart", source.map((s, i) => ({ product: s.product, quantity: lines[i]?.quantity ?? 1 })));
  }), [live, cart, run]);

  const update = useCallback((lineId: string, qty: number) => run(async () => {
    if (qty < 1) return remove_(lineId);
    if (live) { const { cart } = await api<{ cart: Cart }>({ action: "update", cartId: idRef.current, lines: [{ id: lineId, quantity: qty }] }); setCart(cart); }
    else persistDev(devTotals((cart?.lines ?? []).map((l) => (l.id === lineId ? { ...l, quantity: qty } : l))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }).then(() => undefined), [live, cart, run]);

  async function remove_(lineId: string) {
    if (live) { const { cart } = await api<{ cart: Cart }>({ action: "remove", cartId: idRef.current, lineIds: [lineId] }); setCart(cart); }
    else persistDev(devTotals((cart?.lines ?? []).filter((l) => l.id !== lineId)));
  }
  const remove = useCallback((lineId: string) => run(() => remove_(lineId)).then(() => undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [live, cart, run]);

  const checkout = useCallback(() => {
    if (!cart?.checkoutUrl) return;
    track("InitiateCheckout", []);
    window.location.href = cart.checkoutUrl; // Shopify-hosted checkout
  }, [cart]);

  const value = useMemo<Ctx>(() => ({
    cart, open, loading, error, live, upsells,
    openCart: () => setOpen(true), closeCart: () => setOpen(false), add, update, remove, checkout,
  }), [cart, open, loading, error, live, upsells, add, update, remove, checkout]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
