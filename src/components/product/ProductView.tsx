"use client";
import { useState } from "react";
import type { Product } from "@/lib/shopify/types";
import { Gallery } from "./Gallery";
import { PurchasePanel, type Tier } from "./PurchasePanel";

/** Gallery + purchase panel; choosing a pattern swaps the gallery to that pattern's image. */
export function ProductView({ product, tiers, children }: { product: Product; tiers?: Tier[]; children?: React.ReactNode }) {
  const [focus, setFocus] = useState<string>();
  return (
    <div className="grid gap-8 md:grid-cols-[1.05fr_1fr] md:gap-12">
      <div className="md:sticky md:top-28 md:self-start">
        <Gallery images={product.images} focusUrl={focus} title={product.title} />
      </div>
      <div>
        {children}
        <PurchasePanel product={product} tiers={tiers} onPatternFocus={setFocus} />
      </div>
    </div>
  );
}
