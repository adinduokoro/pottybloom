# PottyBloom asset requirements

Source-of-truth assets currently in the project: `public/brand/logo-reference.png` (228×232, includes a stray "02" label and a cream background) and `public/images/products/dev-whale.png` (supplier screenshot, dev only). Everything else is a DEV placeholder.

| Filename | Where used | Size / ratio | Photography direction | Suggested generation prompt |
|---|---|---|---|---|
| `brand/logo.svg` (transparent, no "02") | Header, footer, OG image | SVG, or PNG ≥ 800px wide | Official artwork only, unmodified | n/a — export from the brand file |
| `products/underwear-<pattern>-flat.jpg` (one per pattern) | PDP gallery, swatches, cards | 2000×2000, 1:1 | Flat-lay on warm cream, soft daylight, small cotton sprig | "Flat-lay product photo of toddler training underwear, [pattern], on warm cream linen, soft natural daylight, minimal styling" |
| `products/underwear-lifestyle-1..3.jpg` | PDP gallery | 2000×2500, 4:5 | Real family moments, toddler's face optional, bright bathroom or playroom | "Warm lifestyle photo, parent and toddler in a bright bathroom, training underwear visible, natural light, calm and encouraging" |
| `products/size-guide.jpg` | PDP gallery / size guide | 2000×2000 | Chart from verified supplier data | Design from confirmed measurements |
| `products/detail-construction.jpg` | PDP gallery | 2000×2000 | Macro of waistband, seams, inner layers — must match verified specs | Photograph real samples |
| `home/home-hero.jpg` | Home hero (otherwise uses product image) | 1600×1600, 1:1 | Hero product group shot, cream/peach backdrop | "Premium product hero, three pairs of toddler training underwear fanned out on a peach backdrop, soft shadow" |
| `home/home-demo.jpg` (or short MP4) | Home "demonstration" slot | 1920×840, 16:7 | Hands showing pull-on style and fabric stretch | Photograph / film real product |
| `collections/<handle>.jpg` | Collection cards (set in Shopify) | 1200×1200 | One per challenge category | As needed per product line |
| `og/og-default.jpg` | Social sharing fallback | 1200×630 | Logo + hero product on cream | n/a |

Do not use competitor imagery. Supplier photos should be re-shot or licensed before launch.
