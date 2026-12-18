import { NextResponse } from "next/server";
import { cartAdd, cartCreate, cartGet, cartRemove, cartUpdate, isLive } from "@/lib/shopify";
import type { LineInput } from "@/lib/shopify/types";

type Body =
  | { action: "get"; cartId: string }
  | { action: "add"; cartId?: string; lines: LineInput[] }
  | { action: "update"; cartId: string; lines: { id: string; quantity: number }[] }
  | { action: "remove"; cartId: string; lineIds: string[] };

export async function POST(req: Request) {
  if (!isLive) return NextResponse.json({ error: "Shopify not configured" }, { status: 501 });
  try {
    const b = (await req.json()) as Body;
    switch (b.action) {
      case "get": {
        const cart = await cartGet(b.cartId);
        return NextResponse.json({ cart });
      }
      case "add": {
        if (!Array.isArray(b.lines) || b.lines.length === 0) throw new Error("No lines");
        const cart = b.cartId ? await cartAdd(b.cartId, b.lines) : await cartCreate(b.lines);
        return NextResponse.json({ cart });
      }
      case "update":
        return NextResponse.json({ cart: await cartUpdate(b.cartId, b.lines) });
      case "remove":
        return NextResponse.json({ cart: await cartRemove(b.cartId, b.lineIds) });
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Cart error" }, { status: 500 });
  }
}
