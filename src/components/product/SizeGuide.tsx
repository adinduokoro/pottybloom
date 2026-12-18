"use client";
import { useState } from "react";
import { Dialog, CloseButton } from "@/components/ui/Dialog";
import { sizeGuide } from "@/lib/config";

export function SizeGuideButton({ notes }: { notes?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 text-sm font-bold text-deep underline underline-offset-4">Size guide</button>
      <Dialog open={open} onClose={() => setOpen(false)} label="Size guide">
        <div className="flex items-center justify-between px-5 pt-3"><h2 className="text-2xl">Size guide</h2><CloseButton onClick={() => setOpen(false)} /></div>
        <div className="overflow-y-auto px-5 pb-6">
          <table className="mt-3 w-full overflow-hidden rounded-2xl bg-white text-left">
            <thead className="bg-sage-tint text-sm"><tr><th className="p-3">Size</th><th className="p-3">Child weight</th></tr></thead>
            <tbody>{sizeGuide.rows.map((r) => <tr key={r.size} className="border-t border-sage/20"><td className="p-3 font-bold">{r.size}</td><td className="p-3">{r.weight}</td></tr>)}</tbody>
          </table>
          <p className="mt-4 text-sm">{notes || sizeGuide.tip}</p>
          {process.env.NODE_ENV !== "production" && <p className="mt-3 rounded-xl bg-peach-tint p-3 text-xs">{sizeGuide.note}</p>}
        </div>
      </Dialog>
    </>
  );
}
