export const navLinks = [
  { label: "New", href: "#new" },
  { label: "Collections", href: "/products" },
  { label: "About us", href: "#lookbook" },
  { label: "Delivery", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export type ProductCategory = "Belts" | "Rings" | "Cases";

export type Product = {
  slug: string;
  category: ProductCategory;
  name: string;
  variant: string;
  price: number;
  /** Every product is on promo: the price before the promo. */
  oldPrice: number;
  tag?: "New" | "Sale" | "Pre-order";
  /** Belts only. Omit to offer the default lengths. */
  sizes?: string[];
  /** Label for the option picker. Defaults to "Size". */
  optionLabel?: string;
  /** First image is the main one; the second shows on hover. */
  /** Shopify variant used when ordering. */
  variantId: string;
  /** True when Shopify says there is no stock left (for a ring pack: fewer than 4 rings left). */
  soldOut: boolean;
  /** Ring packs only: the rings to pick from. */
  rings?: RingChoice[];
  images: string[];
  alt: string;
};

/** Choices the customer must make before ordering (belt size, ring pack). null = nothing to pick. */
export const productOptions = (p: Product): string[] | null =>
  isRingPack(p) ? null : (p.sizes ?? (p.category === "Belts" ? ["Standard size"] : null));

/** Rings are sold as a pack: the customer picks RING_PACK_SIZE of the rings (Shopify variants) in `p.rings`. */
export const RING_PACK_SIZE = 4;
/** Price (DH) shown crossed out on a ring pack, so a 70 DH pack reads as -30%. */
export const RING_PACK_OLD_PRICE = 100;
export const isRingPack = (p: Pick<Product, "rings">) => !!p.rings;

export type RingChoice = { id: string; name: string; image: string; soldOut: boolean };

/** Cart option text for a ring pack ("123,456,...") -> ["Crown", "Star", ...]. null if invalid. */
export function ringPackNames(option: string | null, rings: RingChoice[] = []): string[] | null {
  const picked = (option?.split(",") ?? []).map((id) => rings.find((r) => r.id === id));
  if (picked.some((r) => !r)) return null;
  return picked.map((r) => r!.name);
}

/** True when the option is exactly RING_PACK_SIZE different rings that are all in stock. */
export function isValidRingPack(option: string | null, rings: RingChoice[] = []) {
  const ids = option?.split(",") ?? [];
  return (
    ids.length === RING_PACK_SIZE &&
    new Set(ids).size === RING_PACK_SIZE &&
    ids.every((id) => rings.some((r) => r.id === id && !r.soldOut))
  );
}

/** Flat delivery fee (DH) anywhere in Casablanca. */
export const DELIVERY_FEE = 30;

export const categories = [
  {
    name: "Belts & Buckles",
    href: "/products?category=Belts",
    image: "/images/category-belts-buckles.webp",
    size: "big",
    position: "tablet:object-[50%_21.7%]",
  },
  {
    name: "Rings",
    href: "/products?category=Rings",
    image: "/images/product-star-ring-set.webp",
    size: "small",
    position: "object-[50%_40%]",
  },
  {
    name: "Cases",
    href: "/products?category=Cases",
    image: "/images/product-headline-case-silver.webp",
    size: "small",
    position: "object-[50%_30%]",
  },
  {
    name: "Chains & Pendants",
    href: "/products",
    image: "/images/category-chains-pendants.webp",
    size: "wide",
    position: "",
  },
] as const;

export const hotspots = [
  {
    label: "Star Ring Set",
    short: "Star Ring Set",
    left: "37%",
    top: "65%",
    kind: "left",
  },
  {
    label: "Silver Chain Necklace",
    short: "Chain Necklace",
    left: "50%",
    top: "52.6%",
    kind: "mid",
  },
  {
    label: "Headline Case",
    short: "Headline Case",
    left: "85.8%",
    top: "40.7%",
    kind: "end",
  },
] as const;

export const faqs = [
  {
    q: "How long does delivery take?",
    a: "Orders are delivered within 1 day. Delivery costs 30 DH anywhere in Casablanca. We message you on WhatsApp as soon as your parcel ships.",
  },
  {
    q: "Can I pay cash on delivery?",
    a: "Yes. We only accept cash on delivery (COD): you pay in dirhams (DH) when your order arrives. Delivery costs 30 DH anywhere in Casablanca.",
  },
];

export const footerColumns = [
  {
    title: "Shop",
    links: [
      ["Belts & Buckles", "/products?category=Belts"],
      ["Rings", "/products?category=Rings"],
      ["Cases", "/products?category=Cases"],
      ["Chains & Pendants", "/products"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Delivery", "#faq"],
      ["FAQ", "#faq"],
      ["Contact", "#contact"],
      ["About us", "#lookbook"],
    ],
  },
  {
    title: "Social",
    links: [
      ["Instagram", "#instagram"],
      ["TikTok", "#tiktok"],
      ["WhatsApp", "#whatsapp"],
    ],
  },
] as const;

export const discountPercent = (p: Pick<Product, "price" | "oldPrice">) =>
  Math.round((1 - p.price / p.oldPrice) * 100);

export const formatPrice = (n: number) => `${n} DH`;
