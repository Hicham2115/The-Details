"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, ChevronLeft, Search, X, ChevronRight, Heart, Minus, Plus, ShoppingBag, Truck, Wallet, Clock } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import {
  discountPercent,
  formatPrice,
  isRingPack,
  productOptions,
  RING_PACK_SIZE,
  type Product,
} from "@/lib/data";
import { useCart } from "@/stores/cart-store";
import { useFavorites } from "@/stores/favorites-store";
import { cn } from "@/lib/utils";


const tagStyle: Record<NonNullable<Product["tag"]>, string> = {
  New: "bg-tag-new text-foreground",
  Sale: "bg-tag-sale text-accent",
  "Pre-order": "bg-tag-preorder text-foreground",
};

const basePerks = [
  { icon: Wallet, title: "Cash on delivery", text: "Pay in dirhams when your order arrives." },
  { icon: Truck, title: "30 DH delivery", text: "Anywhere in Casablanca." },
  { icon: Clock, title: "Delivered within 1 day", text: "We message you as soon as it ships." },
];

export function ProductDetail({ p }: { p: Product }) {
  const [index, setIndex] = useState(0);
  const sizes = productOptions(p) ?? [];
  const hasOption = sizes.length > 0;
  const label = p.optionLabel ?? "Size";
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);
  const liked = useFavorites((s) => s.slugs.includes(p.slug));
  const toggleFav = useFavorites((s) => s.toggle);
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const ringPack = isRingPack(p);
  const ringChoices = p.rings ?? [];
  const [picked, setPicked] = useState<string[]>([]);
  const [zoom, setZoom] = useState<number | null>(null);
  const zoomBy = (d: number) =>
    setZoom((z) => (z === null ? z : (z + d + ringChoices.length) % ringChoices.length));
  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(null);
      if (e.key === "ArrowLeft") zoomBy(-1);
      if (e.key === "ArrowRight") zoomBy(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);
  const toggleRing = (id: string) => {
    setPicked((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < RING_PACK_SIZE ? [...cur, id] : cur,
    );
    setSizeError(false);
  };

  // Ring packs: the gallery shows the rings the customer can choose from (in stock only).
  const gallery = p.rings ? p.rings.filter((r) => !r.soldOut).map((r) => r.image) : p.images;
  const galleryAlt = (i: number) =>
    p.rings ? p.rings.filter((r) => !r.soldOut)[i].name : i === 0 ? p.alt : `${p.name}, photo ${i + 1}`;
  const count = gallery.length;
  const go = (i: number) => setIndex((i + count) % count);

  const addToCart = () => {
    if (p.soldOut) return;
    if (hasOption && !size) {
      setSizeError(true);
      toast.error(`Pick a ${label.toLowerCase()} first`);
      return;
    }
    if (ringPack) {
      if (picked.length !== RING_PACK_SIZE) {
        setSizeError(true);
        toast.error(`Pick ${RING_PACK_SIZE} rings first`);
        return;
      }
      add(p.slug, picked.join(","), qty);
      openCart();
      return;
    }
    add(p.slug, size, qty);
    openCart();
  };

  return (
    <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-12 tablet:grid-cols-1 tablet:gap-8">
      {/* Gallery */}
      <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-4 tablet:grid-cols-1 tablet:gap-3">
        <ul className="m-0 flex list-none flex-col gap-3 p-0 tablet:order-2 tablet:flex-row tablet:overflow-x-auto tablet:pb-1">
          {gallery.map((src, i) => (
            <li key={`${src}-${i}`} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "relative block aspect-square w-[84px] cursor-pointer overflow-hidden rounded-tag border bg-deep transition-all tablet:w-16",
                  i === index ? "border-accent" : "border-border opacity-60 hover:border-foreground hover:opacity-100",
                )}
              >
                <Image src={src} alt="" fill sizes="84px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>

        <div className="group relative aspect-square overflow-hidden rounded-card border border-border bg-deep tablet:order-1">
          {gallery.map((src, i) => (
            <Image
              key={`${src}-${i}`}
              src={src}
              alt={galleryAlt(i)}
              fill
              priority={i === 0}
              sizes="(max-width: 900px) 100vw, 600px"
              className={cn(
                "object-cover transition-[opacity,scale] duration-700 ease-out",
                i === index ? "opacity-100" : "opacity-0",
              )}
            />
          ))}

          {p.tag && !p.soldOut && (
            <span
              className={cn(
                "absolute top-4 left-4 inline-flex items-center rounded-tag px-2 py-1 text-xs leading-4 font-semibold tracking-[0.08em] uppercase",
                tagStyle[p.tag],
              )}
            >
              {p.tag}
            </span>
          )}

          {p.soldOut && (
            <span className="absolute top-4 left-4 inline-flex items-center rounded-tag bg-background/85 px-2 py-1 text-xs leading-4 font-semibold tracking-[0.08em] uppercase">
              Sold out
            </span>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => go(index - 1)}
                className="absolute top-1/2 left-3 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 transition-colors hover:border-accent hover:text-accent"
              >
                <ChevronLeft className="size-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => go(index + 1)}
                className="absolute top-1/2 right-3 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 transition-colors hover:border-accent hover:text-accent"
              >
                <ChevronRight className="size-5" strokeWidth={1.5} />
              </button>
              <span className="absolute right-4 bottom-4 rounded-pill border border-border bg-surface/90 px-3 py-1 font-display text-sm leading-none tabular-nums">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-6 lg:sticky lg:top-4">
        <div className="flex flex-col gap-3">
          <p className="m-0 text-xs leading-4 font-semibold tracking-[0.08em] text-faint uppercase">{p.category}</p>
          <h1 className="m-0 font-serif text-[clamp(34px,4.4vw,60px)] leading-[1.03] font-normal">{p.name}</h1>
          <p className="m-0 text-sm text-muted-foreground">{p.variant}</p>
          <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-2 font-display text-[44px] leading-none text-accent">
            <span>{formatPrice(p.price)}</span>
            <span className="font-sans text-lg font-normal text-faint line-through">{formatPrice(p.oldPrice)}</span>
            <span className="self-center rounded-tag bg-tag-sale px-2 py-1 font-sans text-xs leading-4 font-semibold tracking-[0.08em] uppercase">
              Promo −{discountPercent(p)}%
            </span>
          </p>
          <p className="m-0 text-xs text-muted-foreground">All prices are promo prices for a limited time.</p>
        </div>

        {ringPack && (
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-3 flex w-full items-center justify-between p-0 text-xs font-semibold tracking-[0.08em] uppercase">
              <span className="text-faint">Choose your {RING_PACK_SIZE} rings</span>
              <span className={cn("tabular-nums", sizeError ? "text-accent" : "text-muted-foreground")}>
                {picked.length} / {RING_PACK_SIZE}
              </span>
            </legend>
            <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0 phone:grid-cols-3">
              {ringChoices.map((r, ri) => {
                const on = picked.includes(r.id);
                const full = !on && picked.length >= RING_PACK_SIZE;
                return (
                  <li key={r.id} className="relative">
                    <button
                      type="button"
                      aria-label={`Zoom ${r.name}`}
                      onClick={() => setZoom(ri)}
                      className="absolute top-1 left-1 z-10 inline-flex size-7 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 hover:border-accent hover:text-accent"
                    >
                      <Search className="size-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={r.soldOut}
                      onClick={() => toggleRing(r.id)}
                      className={cn(
                        "relative block w-full cursor-pointer overflow-hidden rounded-tag border bg-deep text-left transition-all",
                        on ? "border-accent" : "border-border hover:border-foreground",
                        full && "opacity-50",
                        r.soldOut && "cursor-not-allowed hover:border-border",
                      )}
                    >
                      <span className="relative block aspect-square">
                        <Image
                          src={r.image}
                          alt={r.name}
                          fill
                          sizes="120px"
                          className={cn("object-cover", r.soldOut && "opacity-40 grayscale")}
                        />
                        {on && (
                          <span className="absolute top-1 right-1 inline-flex size-5 items-center justify-center rounded-pill bg-accent text-background">
                            <Check className="size-3" strokeWidth={2.5} />
                          </span>
                        )}
                        {r.soldOut && (
                          <span className="absolute inset-x-0 bottom-0 bg-background/85 py-1 text-center text-[10px] font-semibold tracking-[0.08em] uppercase">
                            Sold out
                          </span>
                        )}
                      </span>
                      <span className="block truncate px-2 py-1.5 text-[11px] leading-4 font-semibold">{r.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        {zoom !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ringChoices[zoom].name}
            onClick={() => setZoom(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="relative flex max-h-full w-full max-w-[560px] flex-col gap-3">
              <div className="relative aspect-[3/4] max-h-[75vh] w-full overflow-hidden rounded-card border border-border bg-deep">
                <Image src={ringChoices[zoom].image} alt={ringChoices[zoom].name} fill sizes="560px" className="object-contain" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="m-0 text-sm font-semibold">
                  {ringChoices[zoom].name}
                  {ringChoices[zoom].soldOut && <span className="ml-2 text-faint">Sold out</span>}
                </p>
                {!ringChoices[zoom].soldOut && (
                  <button
                    type="button"
                    onClick={() => toggleRing(ringChoices[zoom].id)}
                    className={cn(buttonVariants({ variant: "solid", size: "pill" }), "h-10 cursor-pointer")}
                  >
                    {picked.includes(ringChoices[zoom].id) ? "Remove from pack" : "Add to pack"}
                  </button>
                )}
              </div>
              <button type="button" aria-label="Close" onClick={() => setZoom(null)} className="absolute top-2 right-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 hover:text-accent">
                <X className="size-5" strokeWidth={1.5} />
              </button>
              <button type="button" aria-label="Previous ring" onClick={() => zoomBy(-1)} className="absolute top-[37%] left-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 hover:text-accent">
                <ChevronLeft className="size-5" strokeWidth={1.5} />
              </button>
              <button type="button" aria-label="Next ring" onClick={() => zoomBy(1)} className="absolute top-[37%] right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-pill border border-border bg-surface/90 hover:text-accent">
                <ChevronRight className="size-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {hasOption && (
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-3 flex w-full items-center justify-between p-0 text-xs font-semibold tracking-[0.08em] uppercase">
              <span className="text-faint">{label}</span>
              {sizeError && <span role="alert" className="text-accent normal-case tracking-normal">Pick a {label.toLowerCase()}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-pill border px-6 text-xs font-semibold tracking-[0.04em] uppercase transition-colors",
                    size === s
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:border-foreground hover:bg-surface",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex h-12 items-center rounded-pill border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-pill hover:text-accent"
            >
              <Minus className="size-4" strokeWidth={1.5} />
            </button>
            <span aria-live="polite" className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-pill hover:text-accent"
            >
              <Plus className="size-4" strokeWidth={1.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={addToCart}
            disabled={p.soldOut}
            className={cn(buttonVariants({ variant: "solid", size: "pill" }), "h-12 min-w-[180px] flex-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50")}
          >
            <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
            <span>{p.soldOut ? "Sold out" : `Add to cart · ${formatPrice(p.price * qty)}`}</span>
          </button>

          <button
            type="button"
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={liked}
            onClick={() => toast(toggleFav(p.slug) ? "Saved to wishlist" : "Removed from wishlist")}
            className={cn(
              "inline-flex size-12 cursor-pointer items-center justify-center rounded-pill border transition-colors",
              liked ? "border-accent bg-tag-sale text-accent" : "border-border hover:border-accent hover:text-accent",
            )}
          >
            <Heart className={cn("size-5", liked && "fill-current")} strokeWidth={1.5} />
          </button>
        </div>

        <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-card border border-border bg-surface p-0">
          {basePerks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4 p-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="m-0 text-sm leading-5 font-semibold">{title}</p>
                <p className="m-0 text-[13px] leading-[18px] text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
