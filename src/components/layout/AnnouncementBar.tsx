import Link from "next/link";
import { announcement } from "@/lib/config";
import { isLive } from "@/lib/shopify";

export function AnnouncementBar() {
  return (
    <>
      {!isLive && (
        <div className="bg-charcoal px-4 py-1.5 text-center text-xs font-bold text-white">
          DEV MODE: using placeholder catalog. Add SHOPIFY_* env vars to connect your store.
        </div>
      )}
      {announcement.enabled && (
        <div className="bg-deep px-4 py-2.5 text-center text-sm font-semibold text-white">
          <Link href={announcement.href} className="hover:underline">{announcement.text}</Link>
        </div>
      )}
    </>
  );
}
