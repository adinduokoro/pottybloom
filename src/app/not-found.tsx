import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-pb py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-4xl">We couldn&apos;t find that page</h1>
      <p className="mx-auto mt-3 max-w-md">It may have moved. Let&apos;s get you back on track.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/" className="btn btn-primary">Back home</Link><Link href="/collections/all" className="btn btn-secondary">Shop all</Link></div>
    </div>
  );
}
