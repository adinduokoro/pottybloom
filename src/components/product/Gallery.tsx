"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/shopify/types";
import { Dialog, CloseButton } from "@/components/ui/Dialog";

/** Swipeable (scroll-snap) carousel on mobile; thumbnail rail on desktop; click for zoom. */
export function Gallery({ images, focusUrl, title }: { images: Img[]; focusUrl?: string; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const goTo = (i: number, smooth = true) => {
    const el = track.current; if (!el) return;
    el.scrollTo({ left: el.clientWidth * i, behavior: smooth ? "smooth" : "auto" });
  };
  useEffect(() => {
    if (!focusUrl) return;
    const i = images.findIndex((im) => im.url === focusUrl);
    if (i >= 0) goTo(i);
  }, [focusUrl, images]);

  if (images.length === 0) return <div className="aspect-square rounded-3xl bg-cream-deep" />;
  return (
    <div className="md:grid md:grid-cols-[5.5rem_1fr] md:gap-4">
      <div className="hidden max-h-[40rem] flex-col gap-3 overflow-y-auto md:flex no-scrollbar" role="tablist" aria-label="Product images">
        {images.map((im, i) => (
          <button key={im.url + i} role="tab" aria-selected={i === idx} aria-label={`Show image ${i + 1}`} onClick={() => goTo(i)}
            className={`relative aspect-square w-full overflow-hidden rounded-2xl border-2 ${i === idx ? "border-deep" : "border-transparent"}`}>
            <Image src={im.url} alt="" fill sizes="88px" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative">
        <div ref={track} onScroll={(e) => { const t = e.currentTarget; setIdx(Math.round(t.scrollLeft / t.clientWidth)); }}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-3xl bg-cream-deep" tabIndex={0} aria-label={`${title} images, swipe to browse`}>
          {images.map((im, i) => (
            <button key={im.url + i} onClick={() => { setZoom(i); setZoomed(false); }} aria-label={`Zoom image ${i + 1} of ${images.length}`}
              className="relative aspect-square w-full shrink-0 snap-center cursor-zoom-in">
              <Image src={im.url} alt={im.altText ?? `${title}, image ${i + 1}`} fill priority={i === 0} sizes="(min-width:1024px) 540px, (min-width:768px) 55vw, 100vw" className="object-cover" />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex justify-center gap-2 md:hidden" aria-hidden>
            {images.map((_, i) => <span key={i} className={`h-2 rounded-full transition-all ${i === idx ? "w-5 bg-deep" : "w-2 bg-sage/50"}`} />)}
          </div>
        )}
      </div>
      <Dialog open={zoom !== null} onClose={() => setZoom(null)} label="Zoomed product image">
        <div className="flex items-center justify-between px-3 py-1"><span className="pl-2 text-sm font-bold">Tap image to {zoomed ? "zoom out" : "zoom in"}</span><CloseButton onClick={() => setZoom(null)} /></div>
        <div className="overflow-auto bg-cream-deep">
          {zoom !== null && (
            <button onClick={() => setZoomed((z) => !z)} className={`relative block aspect-square ${zoomed ? "w-[200%] cursor-zoom-out" : "w-full cursor-zoom-in"}`} aria-label="Toggle zoom">
              <Image src={images[zoom].url} alt={images[zoom].altText ?? title} fill sizes="100vw" className="object-cover" />
            </button>
          )}
        </div>
      </Dialog>
    </div>
  );
}
