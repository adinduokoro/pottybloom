import type { Metadata } from "next";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "Track Your Order", alternates: { canonical: "/track" } };
/** Delegates to a configured tracking provider (NEXT_PUBLIC_TRACKING_URL, e.g. a 17TRACK / AfterShip / Shopify tracking page). */
export default function Track() {
  return (
    <div className="container-pb max-w-2xl py-10 md:py-14">
      <h1 className="text-4xl">Track your order</h1>
      <p className="mt-3">Your shipping confirmation email includes a tracking link. You can also use our tracking page below.</p>
      {site.trackingUrl ? (
        <a href={site.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">Open order tracking</a>
      ) : (
        <p className="mt-6 rounded-2xl bg-peach-tint p-5">Order tracking provider not connected yet. Set NEXT_PUBLIC_TRACKING_URL (see docs/LAUNCH_CHECKLIST.md).</p>
      )}
    </div>
  );
}
