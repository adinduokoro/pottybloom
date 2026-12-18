import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "About PottyBloom", alternates: { canonical: "/about" } };
/* EDIT: add your real founding story here. No company history is invented. */
export default function About() {
  return (
    <div className="container-pb max-w-3xl py-10 md:py-14 prose-pb">
      <p className="eyebrow">About</p>
      <h1 className="mt-2 text-4xl">{site.name}</h1>
      <p className="mt-4 text-xl font-heading font-bold text-deep">{site.tagline}</p>
      <p className="mt-4">We believe potty training should feel encouraging, not stressful. PottyBloom is building a collection of thoughtfully designed essentials to support families through every step toward independence.</p>
      <p>We start with reusable training underwear, and we&apos;re growing into the other things parents ask us for.</p>
      <Link href="/collections/all" className="btn btn-primary no-underline !text-white">Shop PottyBloom</Link>
    </div>
  );
}
