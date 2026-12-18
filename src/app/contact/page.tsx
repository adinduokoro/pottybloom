import type { Metadata } from "next";
import { site } from "@/lib/config";
export const metadata: Metadata = { title: "Contact Us", alternates: { canonical: "/contact" } };
export default function Contact() {
  const email = site.supportEmail;
  return (
    <div className="container-pb max-w-2xl py-10 md:py-14">
      <h1 className="text-4xl">Contact us</h1>
      <p className="mt-3">Questions about sizing, orders or anything else? We&apos;re happy to help.</p>
      {email ? (
        <>
          <p className="mt-6">Email us at <a className="font-bold underline" href={`mailto:${email}`}>{email}</a></p>
          <form action={`mailto:${email}`} method="post" encType="text/plain" className="mt-6 grid gap-4">
            <label className="grid gap-1 font-bold">Name<input name="name" required className="min-h-12 rounded-2xl border border-sage/40 bg-white px-4 font-normal" /></label>
            <label className="grid gap-1 font-bold">Email<input name="email" type="email" required className="min-h-12 rounded-2xl border border-sage/40 bg-white px-4 font-normal" /></label>
            <label className="grid gap-1 font-bold">Message<textarea name="message" required rows={5} className="rounded-2xl border border-sage/40 bg-white p-4 font-normal" /></label>
            <button className="btn btn-primary">Send message</button>
          </form>
        </>
      ) : <p className="mt-6 rounded-2xl bg-peach-tint p-5">Set NEXT_PUBLIC_SUPPORT_EMAIL to show your contact details here.</p>}
    </div>
  );
}
