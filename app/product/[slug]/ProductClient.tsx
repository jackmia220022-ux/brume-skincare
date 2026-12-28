"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Gallery, ProductCard, Stars, Heart } from "@/lib/ui";

export default function ProductClient({ slug }: { slug: string }) {
  const { products, allProducts, fmt, addToBag, setOverlay, admin, showToast, logEvent } = useStore();
  const router = useRouter();
  const p = allProducts.find(x => x.slug === slug);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [openAcc, setOpenAcc] = useState<string | null>("how");
  useEffect(() => { setSize(null); setQty(1); }, [slug]);
  if (!p) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="giant text-6xl">Lost in the mist.</h1>
    <Link href="/shop/" className="mt-6 inline-block rounded-full bg-neutral-900 px-6 py-3 font-bold text-[#f7f1e8]">Back to the shelf</Link></main>;
  const variant = p.sizes.find(s => s.label === size) ?? p.sizes[1] ?? p.sizes[0];
  const related = products.filter(x => x.slug !== p.slug).slice(0, 3);
  const dark = !!p.dark;
  const buyNow = () => { if (variant.stock <= 0) return; addToBag(p.slug, variant.label, qty); setTimeout(() => setOverlay("checkout:"), 60); };
  return (
    <main>
      <section className={`flood ${dark ? "on-dark" : ""}`} style={{ background: p.colour, color: dark ? "#f7f1e8" : "#221a14" }}>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-2">
          <Gallery p={p} />
          <div>
            <p className="mono">{p.category} · {variant.label} · Nº{p.num} · Batch 314</p>
            <div className="mt-3 flex items-start justify-between gap-3">
              <h1 className="giant text-5xl sm:text-7xl">{p.name}</h1>
              <Heart slug={p.slug} dark={dark} />
            </div>
            <p className="mt-3 font-semibold"><Stars r={p.rating} /> {p.rating.toFixed(1)} · {p.reviews.toLocaleString()} reviews</p>
            <p className="mt-4 max-w-lg text-lg leading-relaxed opacity-90">{p.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">{p.tags.map(t => <span key={t} className="mono rounded-full border border-current/40 px-3 py-1.5">{t}</span>)}</div>

            <p className="mt-7 text-4xl font-black">{fmt(variant.price)} <span className="mono align-middle opacity-60">Taxes worked out at checkout</span></p>

            <p className="mono mt-7 opacity-70">Colour world — switch product</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Colour world">
              {products.map(x => (
                <button key={x.slug} aria-pressed={x.slug === p.slug} aria-label={`${x.name}, ${x.word.toLowerCase()} world`}
                  onClick={() => { logEvent("colour-switch", x.slug); router.push(`/product/${x.slug}/`); }}
                  className={`h-11 w-11 rounded-full border-2 ${x.slug === p.slug ? "border-neutral-900 scale-110" : "border-white/60"}`} style={{ background: x.colour }} />
              ))}
            </div>

            <p className="mono mt-6 opacity-70">Size</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose size">
              {p.sizes.map(s => (
                <button key={s.label} aria-pressed={variant.label === s.label} onClick={() => setSize(s.label)}
                  className={`min-h-12 rounded-2xl px-4 py-2 text-left font-bold ${variant.label === s.label ? "bg-neutral-900 text-[#f7f1e8]" : dark ? "bg-white/15" : "bg-white/60"}`}>
                  {s.label} · {fmt(s.price)}
                  <span className={`block text-xs font-semibold ${s.stock <= 0 ? "text-red-500" : "opacity-60"}`}>
                    {s.stock <= 0 ? "Sold out" : s.stock <= admin.settings.lowStock ? `Only ${s.stock} left` : "In stock"}
                  </span>
                </button>
              ))}
            </div>
            <p className="mono mt-3 opacity-60">SKU {variant.sku} · Photos follow the colour world; size changes price & stock</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className={`flex items-center gap-1 rounded-full p-1 ${dark ? "bg-white/15" : "bg-white/60"}`}>
                <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-11 w-11 place-items-center rounded-full font-bold">−</button>
                <span aria-label={`Quantity ${qty}`} className="w-7 text-center font-bold">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty(Math.min(variant.stock || 1, qty + 1))} className="grid h-11 w-11 place-items-center rounded-full font-bold">+</button>
              </div>
              {variant.stock <= 0 ? (
                <button onClick={() => showToast(`We'll pretend to email you when ${p.name} ${variant.label} returns. (Demo — no email sent.)`)}
                  className="h-13 flex-1 rounded-full bg-neutral-900 px-6 py-3.5 font-bold text-[#f7f1e8]">Notify me when back</button>
              ) : (
                <button onClick={() => addToBag(p.slug, variant.label, qty)} className="h-13 flex-1 rounded-full bg-neutral-900 px-6 py-3.5 text-lg font-bold text-[#f7f1e8]">
                  Add to bag · {fmt(variant.price * qty)}
                </button>
              )}
            </div>
            {variant.stock > 0 && (
              <button onClick={buyNow} className={`mt-3 h-13 w-full rounded-full border-2 py-3.5 font-bold ${dark ? "border-white/70" : "border-neutral-900"}`}>Buy it now</button>
            )}

            <div className="mt-7 grid grid-cols-3 gap-3 text-center">
              {[["SHIPPING", "Free over $60, in 2–4 days"], ["RETURNS", "30 days, even if it's open"], ["MADE", "By hand, in batches of 400"]].map(([t, b]) => (
                <div key={t} className={`rounded-3xl p-4 ${dark ? "bg-white/10" : "bg-white/45"}`}>
                  <p className="mono">{t}</p><p className="mt-1.5 text-sm font-semibold leading-snug">{b}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 grid gap-2">
              {[["how", "How to use", p.howTo], ["ing", "Full ingredients", p.fullIngredients]].map(([id, title, body]) => (
                <div key={id} className={`rounded-3xl ${dark ? "bg-white/10" : "bg-white/45"}`}>
                  <button aria-expanded={openAcc === id} onClick={() => setOpenAcc(openAcc === id ? null : id)}
                    className="flex min-h-12 w-full items-center justify-between px-5 py-3.5 text-left font-extrabold">
                    {title}<span aria-hidden>{openAcc === id ? "−" : "+"}</span>
                  </button>
                  {openAcc === id && <p className="px-5 pb-5 leading-relaxed opacity-90">{body}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-labelledby="pairs-h">
        <p className="mono">— Pairs well with</p>
        <h2 id="pairs-h" className="giant mt-3 text-5xl sm:text-6xl">Finish the ritual.</h2>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map(x => <ProductCard key={x.slug} p={x} />)}
        </div>
      </section>
    </main>
  );
}
