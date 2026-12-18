/**
 * Editable storefront copy. Written to avoid unverified specifications, certifications, absorbency levels
 * or guaranteed outcomes. Anything marked VERIFY should be confirmed against the supplier's data before launch,
 * or overridden per product through the `pottybloom.*` metafields in Shopify.
 */
export const benefits = [
  { title: "Reusable & washable", body: "Made to be worn, washed and worn again, so there's less to throw away." },
  { title: "Easy for little hands", body: "A pull-on style that helps toddlers practise dressing themselves." },
  { title: "Feels like real underwear", body: "A familiar underwear feel can help children notice when something's different." },
  { title: "Patterns kids pick themselves", body: "Gender-neutral prints so every child can choose what they love." },
];

export const comparison = {
  headers: ["", "PottyBloom training underwear", "Disposable diapers"],
  rows: [
    ["Reusable", "Yes: wash and wear again", "Single-use"],
    ["Style", "Pull-on, underwear-like", "Tape or pull-up"],
    ["Feel", "Fabric designed to feel like underwear", "Designed to stay dry-feeling"],
    ["Purpose", "A step in the transition to underwear", "Full-time protection"],
  ],
  note: "Every child learns at their own pace. Training underwear is a tool, not a guarantee.",
};

export const howItWorks = [
  { n: "1", title: "Pick size & prints", body: "Choose the size from the guide and let your child help choose patterns." },
  { n: "2", title: "Practise together", body: "Offer regular potty breaks and lots of encouragement. Accidents are part of learning." },
  { n: "3", title: "Wash & repeat", body: "Machine-wash per the care label and they're ready for the next day." /* VERIFY care method */ },
];

export const productFaq = [
  { q: "How is training underwear different from diapers?", a: "Training underwear is a reusable, pull-on style designed to feel more like regular underwear. It's meant to support the transition away from diapers, and it isn't intended to hold as much as a diaper." },
  { q: "How do I choose the correct size?", a: "Use the size guide, which is based on your child's weight. If your child is between sizes, contact us and we'll help you choose." },
  { q: "How should I wash the underwear?", a: "Please follow the care label and the care instructions on this page. We recommend washing before first use." /* VERIFY */ },
  { q: "How much protection can I expect?", a: "Training underwear is designed to help with small accidents while your child learns. It is not a replacement for diapers at times when you need full protection. See the product details above for verified specifications." },
  { q: "Can both boys and girls wear it?", a: "Yes. Our prints are gender-neutral and designed for any child." },
  { q: "How many pairs should I buy?", a: "Every family is different. Many parents like having several pairs on hand so there's always a clean pair ready on days with more accidents. Our packs make it easy to stock up." },
];

export const siteFaq = [
  { group: "Potty training", items: productFaq.slice(0, 1).concat([{ q: "When should we start?", a: "There's no single right age. Many parents look for signs of readiness, such as staying dry for longer stretches or showing interest in the potty. Your pediatrician can offer personal guidance." }]) },
  { group: "Sizing & care", items: productFaq.slice(1, 3) },
  { group: "Protection & use", items: productFaq.slice(3, 6) },
  { group: "Orders & shipping", items: [
    { q: "Where can I track my order?", a: "Use the Track Your Order page with your order number and email." },
    { q: "What are your shipping times and return policy?", a: "Please see our Shipping Policy and Refund Policy pages for the current details." },
  ] },
];

/** Used when a product has no `pottybloom.*` metafield for these sections. */
export const defaultProductSections = {
  construction: "Construction details are listed here once confirmed with our supplier.", // VERIFY: replace via metafield pottybloom.construction
  usage: "Pull on like regular underwear. Encourage regular potty breaks and offer plenty of praise. Change promptly after an accident.",
  care: "Please follow the care label. We recommend washing before first use.", // VERIFY: replace via metafield pottybloom.care_instructions
  shipping: "Shipping and return details are set out in our Shipping Policy and Refund Policy.",
};
