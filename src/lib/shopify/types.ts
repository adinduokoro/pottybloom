export type Money = { amount: string; currencyCode: string };
export type Img = { url: string; altText?: string | null; width?: number | null; height?: number | null };
export type SelectedOption = { name: string; value: string };

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: Money;
  compareAtPrice?: Money | null;
  selectedOptions: SelectedOption[];
  image?: Img | null;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor?: string;
  productType?: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage?: Img | null;
  images: Img[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  priceRange: { min: Money; max: Money };
  seo: { title?: string | null; description?: string | null };
  metafields: Record<string, string>;
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: Img | null;
};

export type CartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    productHandle: string;
    productTitle: string;
    image?: Img | null;
    unitPrice: Money;
  };
  total: Money;
  compareAtTotal?: Money | null;
  discounts: { title: string; amount: Money }[];
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  subtotal: Money;
  total: Money;
  discounts: { title: string; amount: Money }[];
};

/** What the client sends to add something. `snapshot` is only used by the offline dev cart. */
export type LineInput = {
  merchandiseId: string;
  quantity: number;
  snapshot?: CartLine["merchandise"];
};

export type Policy = { title: string; body: string; handle: string } | null;
