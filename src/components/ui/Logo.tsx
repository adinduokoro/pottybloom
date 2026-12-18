import Image from "next/image";

/**
 * Official logo, shown unmodified. The supplied reference PNG includes a "02" slide label at the top,
 * which is hidden by cropping the box (object-bottom). Replace /public/brand/logo-reference.png with a clean
 * transparent SVG/PNG export, then remove the crop (aspect 228/232, object-contain).
 */
export function Logo({ className = "h-12" }: { className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden ${className}`} style={{ aspectRatio: "228 / 196" }}>
      <Image src="/brand/logo-reference.png" alt="PottyBloom" fill sizes="120px" priority className="object-cover object-bottom" />
    </span>
  );
}
