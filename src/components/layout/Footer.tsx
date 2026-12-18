import Link from "next/link";
import { site } from "@/lib/config";
import { Logo } from "@/components/ui/Logo";
import { Newsletter } from "./Newsletter";

const cols = [
  { title: "Shop", links: [["Shop All", "/collections/all"], ["Training Underwear", "/products/reusable-potty-training-underwear"], ["Search", "/search"]] },
  { title: "Help", links: [["FAQ", "/faq"], ["Track Your Order", "/track"], ["Contact Us", "/contact"], ["Shipping Policy", "/policies/shipping-policy"], ["Refund Policy", "/policies/refund-policy"]] },
  { title: "PottyBloom", links: [["About", "/about"], ["Privacy Policy", "/policies/privacy-policy"], ["Terms of Service", "/policies/terms-of-service"]] },
];

export function Footer() {
  return (
    <footer className="mt-10 bg-sage-tint">
      <div className="container-pb grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo className="h-20 w-auto" />
          <p className="mt-3 max-w-xs font-heading font-bold text-deep">{site.tagline}</p>
          <p className="mt-2 max-w-xs text-sm">Thoughtfully designed potty-training essentials for every step toward independence.</p>
          <Newsletter />
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-base">{c.title}</h2>
            <ul className="mt-3 space-y-1">
              {c.links.map(([l, h]) => (
                <li key={h}><Link href={h} className="inline-block py-1.5 text-[0.95rem] hover:underline">{l}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-sage/25 py-5 text-center text-sm">© {new Date().getFullYear()} {site.name}. All rights reserved.</div>
    </footer>
  );
}
