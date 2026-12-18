import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPolicy } from "@/lib/shopify";

const map = {
  "privacy-policy": "privacyPolicy", "refund-policy": "refundPolicy",
  "shipping-policy": "shippingPolicy", "terms-of-service": "termsOfService",
} as const;
const titles: Record<string, string> = { "privacy-policy": "Privacy Policy", "refund-policy": "Refund Policy", "shipping-policy": "Shipping Policy", "terms-of-service": "Terms of Service" };

export function generateStaticParams() { return Object.keys(map).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; return titles[slug] ? { title: titles[slug], alternates: { canonical: `/policies/${slug}` } } : {};
}

/** Policies are edited in Shopify admin (Settings → Policies) and rendered here. Nothing is invented. */
export default async function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const key = map[slug as keyof typeof map];
  if (!key) notFound();
  const policy = await getPolicy(key).catch(() => null);
  return (
    <div className="container-pb max-w-3xl py-10 md:py-14">
      <h1 className="text-4xl">{titles[slug]}</h1>
      {policy?.body
        ? <div className="prose-pb mt-6" dangerouslySetInnerHTML={{ __html: policy.body }} />
        : <p className="mt-6 rounded-2xl bg-peach-tint p-5">This policy hasn&apos;t been published yet. Add it in Shopify admin → Settings → Policies and it will appear here.</p>}
    </div>
  );
}
