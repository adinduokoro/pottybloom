import type { Metadata } from "next";
import { siteFaq } from "@/content/copy";
import { Accordion } from "@/components/ui/Accordion";
export const metadata: Metadata = { title: "Frequently Asked Questions", alternates: { canonical: "/faq" } };
export default function FAQ() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: siteFaq.flatMap((g) => g.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
  return (
    <div className="container-pb max-w-3xl py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 className="text-4xl">Frequently asked questions</h1>
      {siteFaq.map((g) => <section key={g.group} className="mt-10"><h2 className="mb-4 text-2xl">{g.group}</h2><Accordion items={g.items} /></section>)}
    </div>
  );
}
