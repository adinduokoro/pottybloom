export function Accordion({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <div className="divide-y divide-sage/25 rounded-3xl border border-sage/25 bg-white">
      {items.map((it) => (
        <details key={it.q} className="group px-5 py-1 md:px-7">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-heading text-base font-bold text-deep md:text-lg [&::-webkit-details-marker]:hidden">
            {it.q}
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-sage-tint text-xl leading-none transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="pb-5 pr-8 leading-relaxed text-charcoal/90">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
