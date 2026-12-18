"use client";
import { useState } from "react";
import { site } from "@/lib/config";

/** Posts to your email provider's form endpoint (NEXT_PUBLIC_NEWSLETTER_ACTION_URL). If unset, the form says so rather than faking a signup. */
export function Newsletter({ large = false }: { large?: boolean }) {
  const [state, setState] = useState<"idle" | "ok" | "err" | "unset">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!site.newsletterAction) return setState("unset");
    try {
      const r = await fetch(site.newsletterAction, { method: "POST", body: new FormData(e.currentTarget), mode: "no-cors" });
      setState(r ? "ok" : "err");
    } catch { setState("err"); }
  }
  return (
    <form onSubmit={submit} className={large ? "mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row" : "mt-5 flex max-w-sm gap-2"}>
      <label htmlFor={large ? "nl-lg" : "nl"} className="sr-only">Email address</label>
      <input id={large ? "nl-lg" : "nl"} name="email" type="email" required placeholder="Your email" autoComplete="email"
        className="min-h-12 w-full min-w-0 flex-1 rounded-full border border-sage/40 bg-white px-5 text-base" />
      <button className="btn btn-primary !min-h-12 !px-6 !text-base">Subscribe</button>
      <p role="status" className="sr-only">{state === "ok" ? "Subscribed" : ""}</p>
      {state === "ok" && <p className="basis-full text-sm font-semibold text-deep">Thanks! Check your inbox.</p>}
      {state === "err" && <p className="basis-full text-sm text-[#9a3b26]">Something went wrong. Please try again.</p>}
      {state === "unset" && <p className="basis-full text-sm">Newsletter provider not connected yet.</p>}
    </form>
  );
}
