"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Package } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types";

const gutter = "px-4 sm:px-[4%]";

const photos = {
  hero: "/storefront/hero-desk.jpg",
  light: "/storefront/light-keyboard.jpg",
  dark: "/storefront/dark-keyboard.jpg",
  flux: "/storefront/flux-keyboard.jpg",
};

export function StorefrontHome({ products }: { products: Product[] }) {
  const [category, setCategory] = useState("All");
  const bySlug = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);
  const arrivals = ["pro-75", "flux-75", "core-65", "air-60"]
    .map((slug) => bySlug.get(slug))
    .filter((product): product is Product => Boolean(product));
  const filteredArrivals = category === "All"
    ? arrivals
    : category === "Accessories"
      ? []
      : arrivals.filter((product) => product.layout === category);
  const core = bySlug.get("core-65");
  const pro = bySlug.get("pro-75");
  const flux = bySlug.get("flux-75");
  const air = bySlug.get("air-60");
  const heroProduct = core ?? products[0];

  if (!heroProduct) {
    return <div className={`${gutter} py-24 text-center`}><h1 className="text-2xl font-semibold">The collection is on its way</h1></div>;
  }

  const categories = [
    { label: "All", image: photos.hero },
    { label: "60%", image: air?.images[0] },
    { label: "65%", image: core?.images[0] },
    { label: "75%", image: pro?.images[0] },
    { label: "Accessories", image: undefined },
  ];

  return (
    <div className="font-inter overflow-hidden bg-white text-neutral-950">
      <Link href="/shop" aria-label="Shop the KeyStore collection" className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-inset">
        <Image src={photos.hero} alt="Mechanical keyboards on a gridded desk mat" width={710} height={400} priority sizes="100vw" className="block aspect-[27/10] min-h-[240px] w-full object-cover" />
      </Link>

      <div className={gutter}>
      <section id="categories" aria-label="Shop by category" className="scrollbar-none mt-3 flex gap-1 overflow-x-auto pb-1">
          {categories.map(({ label, image }) => (
            <button key={label} type="button" aria-pressed={category === label} onClick={() => setCategory(label)} className="min-w-[110px] flex-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950">
              <span className="relative flex aspect-square items-center justify-center overflow-hidden bg-neutral-100">
                {image ? <Image src={image} alt="" fill sizes="(min-width: 768px) 18vw, 30vw" className="object-cover" /> : <Package className="size-7 text-neutral-500" aria-hidden="true" />}
              </span>
              <span className={`block py-2 text-sm ${category === label ? "font-bold underline underline-offset-4" : "font-normal"}`}>{label}</span>
            </button>
          ))}
        </section>

        <section aria-labelledby="season-title" className="mt-10">
          <div className="mb-3 flex items-center justify-between gap-4">
            <div><h2 id="season-title" className="text-xl font-extrabold uppercase sm:text-2xl">New Year collection</h2><p className="mt-1 text-sm text-neutral-700">New Year, new desk</p></div>
            <Link href="/shop" className="min-h-11 shrink-0 py-3 text-xs font-semibold sm:text-[13px]">Shop Now</Link>
          </div>
          <Link href={core ? `/shop/${core.slug}` : "/shop"} className="relative block h-[360px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950">
            <Image src={photos.light} alt="White mechanical keyboard on a gridded desk mat" fill sizes="92vw" className="object-cover" />
            <span className="absolute left-[4%] top-1/2 -translate-y-1/2 bg-white/[0.94] px-5 py-4 font-serif text-2xl italic leading-tight text-rose-900 sm:px-8 sm:py-6 sm:text-4xl">A season<br />to type in</span>
          </Link>
        </section>

        <section id="new" aria-labelledby="arrivals-title" className="scroll-mt-8">
          <div className="mb-3 mt-10 flex items-center justify-between gap-4">
            <h2 id="arrivals-title" className="text-2xl font-extrabold uppercase">New arrivals</h2>
            <Link href="/shop" className="min-h-11 shrink-0 py-3 text-xs font-semibold sm:text-[13px]">Shop Now</Link>
          </div>
          {filteredArrivals.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-1 gap-y-5 sm:grid-cols-4 sm:gap-y-6">
              {filteredArrivals.map((product) => <li key={product.id} className="min-w-0"><ProductCard product={product} /></li>)}
            </ul>
          ) : <p className="py-6 text-sm text-neutral-600">No items in this category right now.</p>}
        </section>

        {core && pro && <section aria-label="Featured keyboard layouts" className="mt-10 grid gap-2 sm:grid-cols-2">
          <PhotoTile href={`/shop/${core.slug}`} src={photos.light} alt={`${core.name}, ${core.layout} keyboard`} label={<>Everyday<br />65%</>} className="h-[600px]" />
          <PhotoTile href={`/shop/${pro.slug}`} src={photos.dark} alt={`${pro.name}, ${pro.layout} keyboard`} label={<>Expanded<br />75%</>} className="h-[600px]" />
        </section>}

        <section id="more" aria-labelledby="collections-title" className="scroll-mt-8">
          <div className="mb-3 mt-10 flex items-center justify-between gap-4">
            <div><h2 id="collections-title" className="text-2xl font-extrabold uppercase">More collections</h2><p className="mt-1 text-sm text-neutral-700">Shop our collections</p></div>
            <Link href="/shop" className="min-h-11 shrink-0 py-3 text-xs font-semibold sm:text-[13px]">Shop Now</Link>
          </div>
          <div className="grid gap-1 sm:grid-cols-3">
            {[
              { product: pro, src: photos.dark, title: "Pro 75 collection" },
              { product: core, src: photos.light, title: "Core 65 collection" },
              { product: flux, src: photos.flux, title: "Flux 75 collection" },
            ].filter((item): item is { product: Product; src: string; title: string } => Boolean(item.product)).map(({ product, src, title }) => (
              <PhotoTile key={product.id} href={`/shop/${product.slug}`} src={src} alt={`${product.name} keyboard`} label={<>{product.name}<br />collection</>} className="h-[440px]" />
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="looks-title" className="mt-8 sm:mt-10">
        <div className={`${gutter} mb-3 flex items-center justify-between gap-4`}>
          <div><h2 id="looks-title" className="text-2xl font-extrabold uppercase">#KeyStoreLooks</h2><p className="mt-1 text-sm text-neutral-700">Real desks. Click and shop the look.</p></div>
          <Link href="/shop" className="min-h-11 shrink-0 py-3 text-xs font-semibold sm:text-[13px]">Shop Now</Link>
        </div>
        <div className="grid gap-1 sm:grid-cols-3">
          {[
            { product: core, src: photos.hero },
            { product: pro, src: photos.dark },
            { product: flux, src: photos.flux },
          ].filter((item): item is { product: Product; src: string } => Boolean(item.product)).map(({ product, src }) => (
            <Link key={product.id} href={`/shop/${product.slug}`} className="relative block h-[440px] min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950">
              <Image src={src} alt={`${product.name} keyboard on a desk`} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
              <span className="absolute bottom-3 right-3 bg-white px-3 py-2 text-xs">@{product.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function PhotoTile({ href, src, alt, label, className }: { href: string; src: string; alt: string; label: React.ReactNode; className: string }) {
  return <Link href={href} className={`group relative block min-w-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 ${className}`}>
    <Image src={src} alt={alt} fill sizes="(min-width: 640px) 46vw, 92vw" className="object-cover" />
    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-6 pt-12 text-center text-[26px] font-extrabold uppercase leading-[1.1] text-white">{label}</span>
  </Link>;
}
