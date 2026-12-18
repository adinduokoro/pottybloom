import "server-only";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const version = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2025-10";

/** True when real Shopify credentials are present. Otherwise the storefront runs on clearly-labelled dev fixtures. */
export const isLive = Boolean(domain && token);

export async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
  opts: { revalidate?: number } = {},
): Promise<T> {
  if (!isLive) throw new Error("Shopify credentials are not configured");
  const res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token!,
    },
    body: JSON.stringify({ query, variables }),
    // Cart operations must never be cached; catalog reads revalidate.
    ...(opts.revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate: opts.revalidate } }),
  });
  if (!res.ok) throw new Error(`Shopify HTTP ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  return json.data as T;
}
