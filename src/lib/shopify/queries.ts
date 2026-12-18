import { productMetafieldKeys } from "../config";

const identifiers = productMetafieldKeys
  .map((k) => `{namespace:"pottybloom", key:"${k}"}`)
  .join(",");

export const PRODUCT_FRAGMENT = `
fragment ProductFields on Product {
  id handle title description descriptionHtml vendor productType tags availableForSale
  featuredImage { url altText width height }
  images(first: 20) { nodes { url altText width height } }
  options { name values }
  priceRange: priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  seo { title description }
  metafields(identifiers: [${identifiers}]) { key value }
  variants(first: 100) {
    nodes {
      id title availableForSale quantityAvailable
      price { amount currencyCode }
      compareAtPrice { amount currencyCode }
      selectedOptions { name value }
      image { url altText width height }
    }
  }
}`;

export const PRODUCT_BY_HANDLE = `${PRODUCT_FRAGMENT} query($handle:String!){ product(handle:$handle){ ...ProductFields } }`;
export const PRODUCTS_LIST = `${PRODUCT_FRAGMENT} query($first:Int!, $query:String, $sortKey:ProductSortKeys, $reverse:Boolean){
  products(first:$first, query:$query, sortKey:$sortKey, reverse:$reverse){ nodes { ...ProductFields } } }`;
export const COLLECTION_BY_HANDLE = `${PRODUCT_FRAGMENT} query($handle:String!, $first:Int!){
  collection(handle:$handle){ id handle title description image{url altText width height}
    products(first:$first){ nodes { ...ProductFields } } } }`;
export const COLLECTIONS_LIST = `query{ collections(first:50){ nodes{ id handle title description image{url altText width height} } } }`;
export const RECOMMENDATIONS = `${PRODUCT_FRAGMENT} query($productId:ID!){ productRecommendations(productId:$productId){ ...ProductFields } }`;
export const POLICIES = `query{ shop{
  privacyPolicy{title body handle} refundPolicy{title body handle}
  shippingPolicy{title body handle} termsOfService{title body handle} } }`;

const CART_FRAGMENT = `
fragment CartFields on Cart {
  id checkoutUrl totalQuantity
  cost { subtotalAmount{amount currencyCode} totalAmount{amount currencyCode} }
  discountAllocations {
    discountedAmount{amount currencyCode}
    ... on CartAutomaticDiscountAllocation { title }
    ... on CartCodeDiscountAllocation { code }
    ... on CartCustomDiscountAllocation { title }
  }
  lines(first: 100) { nodes {
    id quantity
    cost { totalAmount{amount currencyCode} compareAtAmountPerQuantity{amount currencyCode} amountPerQuantity{amount currencyCode} }
    discountAllocations {
      discountedAmount{amount currencyCode}
      ... on CartAutomaticDiscountAllocation { title }
      ... on CartCodeDiscountAllocation { code }
      ... on CartCustomDiscountAllocation { title }
    }
    merchandise { ... on ProductVariant {
      id title selectedOptions{name value} image{url altText width height}
      product { handle title }
    } }
  } }
}`;

export const CART_GET = `${CART_FRAGMENT} query($id:ID!){ cart(id:$id){ ...CartFields } }`;
export const CART_CREATE = `${CART_FRAGMENT} mutation($lines:[CartLineInput!]){ cartCreate(input:{lines:$lines}){ cart{...CartFields} userErrors{message} } }`;
export const CART_ADD = `${CART_FRAGMENT} mutation($id:ID!,$lines:[CartLineInput!]!){ cartLinesAdd(cartId:$id,lines:$lines){ cart{...CartFields} userErrors{message} } }`;
export const CART_UPDATE = `${CART_FRAGMENT} mutation($id:ID!,$lines:[CartLineUpdateInput!]!){ cartLinesUpdate(cartId:$id,lines:$lines){ cart{...CartFields} userErrors{message} } }`;
export const CART_REMOVE = `${CART_FRAGMENT} mutation($id:ID!,$lineIds:[ID!]!){ cartLinesRemove(cartId:$id,lineIds:$lineIds){ cart{...CartFields} userErrors{message} } }`;
