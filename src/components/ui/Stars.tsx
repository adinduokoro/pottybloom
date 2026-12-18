/** Reviews integration slot. Renders the configured provider's widget container; shows nothing if none/no reviews (no fake reviews). */
import { site } from "@/lib/config";

export function ReviewsWidget({ productId, handle }: { productId: string; handle: string }) {
  const id = productId.split("/").pop();
  if (site.reviewsProvider === "none") return null;
  // Each provider's script (installed via its Shopify app / theme embed) hydrates these standard containers.
  if (site.reviewsProvider === "judgeme")
    return <div id="judgeme_product_reviews" className="jdgm-widget jdgm-review-widget" data-id={id} data-handle={handle} />;
  if (site.reviewsProvider === "loox") return <div id="looxReviews" data-product-id={id} />;
  return <div className="stamped-reviews" data-product-id={id} />;
}
