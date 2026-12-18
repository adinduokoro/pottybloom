"use client";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { CONSENT_KEY, track } from "@/lib/analytics";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GA = process.env.NEXT_PUBLIC_GA4_ID;

const subscribe = (cb: () => void) => { window.addEventListener("pb-consent", cb); return () => window.removeEventListener("pb-consent", cb); };
const readConsent = () => (localStorage.getItem(CONSENT_KEY) as "granted" | "denied" | null) ?? null;

/** Loads Meta Pixel / GA4 only after the visitor accepts. Renders a small consent banner if any provider is configured. */
export function Analytics() {
  const consent = useSyncExternalStore(subscribe, readConsent, () => null);
  const pathname = usePathname();
  const enabled = Boolean(PIXEL || GA);

  useEffect(() => {
    if (consent === "granted") track("PageView");
  }, [pathname, consent]);

  if (!enabled) return null;
  const choose = (v: "granted" | "denied") => { localStorage.setItem(CONSENT_KEY, v); window.dispatchEvent(new Event("pb-consent")); };

  return (
    <>
      {consent === "granted" && PIXEL && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${PIXEL}');`}</Script>
      )}
      {consent === "granted" && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}',{send_page_view:false});`}</Script>
        </>
      )}
      {consent === null && (
        <div role="dialog" aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-sage/30 bg-cream p-4 shadow-lg md:bottom-5">
          <p className="text-sm">We use cookies for analytics and to measure our ads. You can accept or decline; the store works either way.</p>
          <div className="mt-3 flex gap-2">
            <button className="btn btn-primary !min-h-11 !px-5 !text-sm" onClick={() => choose("granted")}>Accept</button>
            <button className="btn btn-secondary !min-h-11 !px-5 !text-sm" onClick={() => choose("denied")}>Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
