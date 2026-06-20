import { Category, Product } from "./types";

export const MOCK_CATEGORIES: Category[] = [
  {
    id: "cat-1",
    name: "Rings",
    slug: "rings",
    description: "Elegant bands, solitaires, and statement rings crafted in gold and silver.",
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80",
    is_active: true,
    sort_order: 1
  },
  {
    id: "cat-2",
    name: "Necklaces",
    slug: "necklaces",
    description: "Timeless pendants, lockets, and chains designed to sit gracefully.",
    image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80",
    is_active: true,
    sort_order: 2
  },
  {
    id: "cat-3",
    name: "Earrings",
    slug: "earrings",
    description: "From minimalist studs to elaborate drop earrings and classic hoops.",
    image_url: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&auto=format&fit=crop&q=80",
    is_active: true,
    sort_order: 3
  },
  {
    id: "cat-4",
    name: "Bracelets",
    slug: "bracelets",
    description: "Stunning cuffs, delicate chains, and statement bangles.",
    image_url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&auto=format&fit=crop&q=80",
    is_active: true,
    sort_order: 4
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Aurelia Eternal Gold Band",
    slug: "aurelia-eternal-gold-band",
    short_desc: "A sleek, classic 18k solid gold band designed for everyday elegance.",
    description: "Indulge in the beauty of simplicity. The Aurelia Eternal Gold Band is handcrafted from ethically sourced 18k yellow gold, featuring a comfortable polished inner sleeve and a striking brushed exterior. Perfect for stacking or wearing as a standalone statement of quiet luxury.",
    price: 18500,
    compare_price: 22000,
    category_id: "cat-1",
    material: "Gold",
    tags: ["classic", "band", "stackable", "everyday"],
    is_published: true,
    is_featured: true,
    category: MOCK_CATEGORIES[0],
    images: [
      {
        id: "img-1-1",
        product_id: "prod-1",
        url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80",
        alt_text: "Aurelia Eternal Gold Band - Front View",
        is_primary: true,
        sort_order: 1
      },
      {
        id: "img-1-2",
        product_id: "prod-1",
        url: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&auto=format&fit=crop&q=80",
        alt_text: "Aurelia Eternal Gold Band - Detail",
        is_primary: false,
        sort_order: 2
      }
    ],
    variants: [
      { id: "var-1-1", product_id: "prod-1", name: "Size 5", is_available: true, sort_order: 1 },
      { id: "var-1-2", product_id: "prod-1", name: "Size 6", is_available: true, sort_order: 2 },
      { id: "var-1-3", product_id: "prod-1", name: "Size 7", is_available: true, sort_order: 3 },
      { id: "var-1-4", product_id: "prod-1", name: "Size 8", is_available: false, sort_order: 4 }
    ]
  },
  {
    id: "prod-2",
    name: "Seraphina Sapphire Solitaire Necklace",
    slug: "seraphina-sapphire-solitaire-necklace",
    short_desc: "A stunning deep blue sapphire pendant suspended from a delicate gold chain.",
    description: "Let your elegance shine. The Seraphina Necklace features a brilliant, round-cut natural blue sapphire ethically sourced from Sri Lanka, set in a minimal four-prong setting of 14k yellow gold. Comes with an adjustable 16-18 inch cable chain.",
    price: 34500,
    compare_price: null,
    category_id: "cat-2",
    material: "Gold",
    tags: ["pendant", "sapphire", "blue", "luxury"],
    is_published: true,
    is_featured: true,
    category: MOCK_CATEGORIES[1],
    images: [
      {
        id: "img-2-1",
        product_id: "prod-2",
        url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80",
        alt_text: "Seraphina Sapphire Solitaire Necklace",
        is_primary: true,
        sort_order: 1
      },
      {
        id: "img-2-2",
        product_id: "prod-2",
        url: "https://images.unsplash.com/photo-1611085583191-a3b1a30a5a40?w=800&auto=format&fit=crop&q=80",
        alt_text: "Seraphina Necklace Chain View",
        is_primary: false,
        sort_order: 2
      }
    ],
    variants: [
      { id: "var-2-1", product_id: "prod-2", name: "14K Yellow Gold", is_available: true, sort_order: 1 },
      { id: "var-2-2", product_id: "prod-2", name: "14K White Gold", is_available: true, sort_order: 2 }
    ]
  },
  {
    id: "prod-3",
    name: "Esmeralda Tear Drop Earrings",
    slug: "esmeralda-tear-drop-earrings",
    short_desc: "Exquisite drop earrings featuring pear-cut simulated emeralds.",
    description: "Add a touch of vintage royal glamour to your look. Crafted in 925 sterling silver with a thick gold vermeil finish, the Esmeralda Earrings carry stunning tear-drop emerald green stones surrounded by micro-paved cubic zirconia. Lightweight and secure for evening wear.",
    price: 12800,
    compare_price: 15500,
    category_id: "cat-3",
    material: "Silver",
    tags: ["drop", "emerald", "vintage", "statement"],
    is_published: true,
    is_featured: true,
    category: MOCK_CATEGORIES[2],
    images: [
      {
        id: "img-3-1",
        product_id: "prod-3",
        url: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&auto=format&fit=crop&q=80",
        alt_text: "Esmeralda Tear Drop Earrings",
        is_primary: true,
        sort_order: 1
      }
    ],
    variants: [
      { id: "var-3-1", product_id: "prod-3", name: "Gold Vermeil", is_available: true, sort_order: 1 },
      { id: "var-3-2", product_id: "prod-3", name: "925 Sterling Silver", is_available: true, sort_order: 2 }
    ]
  },
  {
    id: "prod-4",
    name: "Luminary Diamond Tennis Bracelet",
    slug: "luminary-diamond-tennis-bracelet",
    short_desc: "A continuous flow of brilliant-cut diamonds in a sterling silver setting.",
    description: "A statement of ultimate refinement. The Luminary Tennis Bracelet features a flawless line of round brilliant simulated diamonds that catch light from every angle. Made with high-grade sterling silver, it features a double-trigger safety clasp.",
    price: 24000,
    compare_price: 28500,
    category_id: "cat-4",
    material: "Silver",
    tags: ["tennis", "bracelet", "diamond", "classic"],
    is_published: true,
    is_featured: true,
    category: MOCK_CATEGORIES[3],
    images: [
      {
        id: "img-4-1",
        product_id: "prod-4",
        url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&auto=format&fit=crop&q=80",
        alt_text: "Luminary Diamond Tennis Bracelet",
        is_primary: true,
        sort_order: 1
      },
      {
        id: "img-4-2",
        product_id: "prod-4",
        url: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&auto=format&fit=crop&q=80",
        alt_text: "Luminary Bracelet Stack",
        is_primary: false,
        sort_order: 2
      }
    ],
    variants: [
      { id: "var-4-1", product_id: "prod-4", name: "6.5 inches", is_available: true, sort_order: 1 },
      { id: "var-4-2", product_id: "prod-4", name: "7.0 inches", is_available: true, sort_order: 2 },
      { id: "var-4-3", product_id: "prod-4", name: "7.5 inches", is_available: true, sort_order: 3 }
    ]
  },
  {
    id: "prod-5",
    name: "Helena Rose Gold Minimalist Band",
    slug: "helena-rose-gold-minimalist-band",
    short_desc: "A delicate, ultra-slim 14k rose gold band with a hammered texture.",
    description: "Whispers of romance. The Helena band is individually hammered by hand to reflect light in a organic, organic way. Fashioned in warm 14k rose gold, this ultra-slim 1.5mm band is perfect for styling with engagement rings or wearing in multiples.",
    price: 9500,
    compare_price: null,
    category_id: "cat-1",
    material: "Rose Gold",
    tags: ["rose gold", "minimalist", "band", "hammered"],
    is_published: true,
    is_featured: false,
    category: MOCK_CATEGORIES[0],
    images: [
      {
        id: "img-5-1",
        product_id: "prod-5",
        url: "https://images.unsplash.com/photo-1543294001-f7cbfe92237e?w=800&auto=format&fit=crop&q=80",
        alt_text: "Helena Rose Gold Minimalist Band",
        is_primary: true,
        sort_order: 1
      }
    ],
    variants: [
      { id: "var-5-1", product_id: "prod-5", name: "Size 5", is_available: true, sort_order: 1 },
      { id: "var-5-2", product_id: "prod-5", name: "Size 6", is_available: true, sort_order: 2 },
      { id: "var-5-3", product_id: "prod-5", name: "Size 7", is_available: true, sort_order: 3 }
    ]
  },
  {
    id: "prod-6",
    name: "Celeste Pearl Blossom Pendant",
    slug: "celeste-pearl-blossom-pendant",
    short_desc: "A round freshwater pearl centered in a delicate silver flower setting.",
    description: "Timeless pearl, reimagined. The Celeste Pendant showcases a lustrous, hand-selected AAA freshwater pearl sitting gracefully in the heart of a sterling silver floral pattern. Suspended from an elegant sterling silver bail and fine chain.",
    price: 11200,
    compare_price: 13000,
    category_id: "cat-2",
    material: "Silver",
    tags: ["pendant", "pearl", "silver", "floral"],
    is_published: true,
    is_featured: false,
    category: MOCK_CATEGORIES[1],
    images: [
      {
        id: "img-6-1",
        product_id: "prod-6",
        url: "https://images.unsplash.com/photo-1611085583191-a3b1a30a5a40?w=800&auto=format&fit=crop&q=80",
        alt_text: "Celeste Pearl Blossom Pendant",
        is_primary: true,
        sort_order: 1
      }
    ],
    variants: [
      { id: "var-6-1", product_id: "prod-6", name: "Freshwater White", is_available: true, sort_order: 1 },
      { id: "var-6-2", product_id: "prod-6", name: "Freshwater Pink", is_available: true, sort_order: 2 }
    ]
  },
  {
    id: "prod-7",
    name: "Classic Aureate Hoop Earrings",
    slug: "classic-aureate-hoop-earrings",
    short_desc: "Versatile, medium-sized gold hoops designed for lightweight comfort.",
    description: "Every wardrobe's essential. These 25mm hoop earrings are hollow-formed to offer maximum impact with virtually zero weight on your ears. Polished to a high-shine mirror finish in premium 18k gold plating over sterling silver.",
    price: 7800,
    compare_price: 9000,
    category_id: "cat-3",
    material: "Gold",
    tags: ["hoop", "gold", "classic", "minimalist"],
    is_published: true,
    is_featured: false,
    category: MOCK_CATEGORIES[2],
    images: [
      {
        id: "img-7-1",
        product_id: "prod-7",
        url: "https://images.unsplash.com/photo-1635767790028-3e9a7e021088?w=800&auto=format&fit=crop&q=80",
        alt_text: "Classic Aureate Hoop Earrings",
        is_primary: true,
        sort_order: 1
      }
    ],
    variants: [
      { id: "var-7-1", product_id: "prod-7", name: "Standard Pair", is_available: true, sort_order: 1 }
    ]
  },
  {
    id: "prod-8",
    name: "Amara Vintage Gold Bangle",
    slug: "amara-vintage-gold-bangle",
    short_desc: "A detailed, antique-style gold cuff adorned with filigree engraving.",
    description: "Inspired by royal heirloom designs. The Amara Bangle features intricate hand-carved filigree patterns across a structured hinge-cuff. Crafted in 18k yellow gold-plated brass, with an antiqued wash that highlights the design's depths.",
    price: 15500,
    compare_price: 19000,
    category_id: "cat-4",
    material: "Gold",
    tags: ["bangle", "vintage", "carved", "heirloom"],
    is_published: true,
    is_featured: false,
    category: MOCK_CATEGORIES[3],
    images: [
      {
        id: "img-8-1",
        product_id: "prod-8",
        url: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&auto=format&fit=crop&q=80",
        alt_text: "Amara Vintage Gold Bangle",
        is_primary: true,
        sort_order: 1
      }
    ],
    variants: [
      { id: "var-8-1", product_id: "prod-8", name: "Medium Fit", is_available: true, sort_order: 1 },
      { id: "var-8-2", product_id: "prod-8", name: "Large Fit", is_available: true, sort_order: 2 }
    ]
  }
];
