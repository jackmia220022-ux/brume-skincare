"use client";
import Link from "next/link";
import { useState } from "react";
import { JOURNAL, img } from "./data";
import { useStore } from "./store";
import { ProductCard, src } from "./ui";

export function Collection({ title, kicker, filter, colour, word, blurb }: {
  title: string; kicker: string; filter?: "Face" | "Hands"; colour: string; word: string; blurb: string;
}) {
  const { products } = useStore();
  const [sort, setSort] = useState("featured");
  let items = filter ? products.filter(p => p.category === filter) : [...products];
  if (sort === "price-low") items = [...items].sort((a, b) => a.sizes[0].price - b.sizes[0].price);
  if (sort === "price-high") items = [...items].sort((a, b) => b.sizes[0].price - a.sizes[0].price);
  if (sort === "rating") items = [...items].sort((a, b) => b.rating - a.rating);
  const dark = word === "NIGHT";
  return (
    <main>
      <section className="flood relative overflow-hidden" style={{ background: colour, color: dark ? "#f7f1e8" : "#221a14" }}>
        <span className="giant pointer-events-none absolute -right-4 top-6 text-[16vw] opacity-20 select-none" aria-hidden>{word}</span>
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-8">
          <p className="mono">{kicker}</p>
          <h1 className="giant mt-3 text-6xl sm:text-8xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg opacity-85">{blurb}</p>
          <p className="mono mt-6 opacity-60">{items.length} product{items.length === 1 ? "" : "s"} · Free shipping over $60</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="mono" role="status">Showing {items.length}</p>
          <label className="flex items-center gap-2 font-semibold">Sort
            <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)} className="h-11 rounded-full border border-black/15 bg-white px-3">
              <option value="featured">Featured</option><option value="price-low">Price, low to high</option>
              <option value="price-high">Price, high to low</option><option value="rating">Top rated</option>
            </select></label>
        </div>
        {items.length === 0 ? <p className="py-16 text-center font-bold">Nothing here right now — check the full shelf.</p> :
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(p => <ProductCard key={p.slug} p={p} />)}</div>}
      </section>
    </main>
  );
}

export function JournalPage() {
  const [open, setOpen] = useState<string | null>(JOURNAL[0].slug);
  return (
    <main>
      <section className="relative overflow-hidden" style={{ background: "#f4c6d4" }}>
        <span className="giant pointer-events-none absolute -right-4 top-6 text-[15vw] opacity-20 select-none" aria-hidden>NOTES</span>
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-8">
          <p className="mono">— Journal</p>
          <h1 className="giant mt-3 text-6xl sm:text-8xl">Notes from<br />the still room.</h1>
          <p className="mt-5 max-w-xl text-lg opacity-85">Colour theory, batch diaries, and a defence of using less.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-5 px-5 py-14 sm:px-8">
        {JOURNAL.map(j => (
          <article key={j.slug} className="rounded-[1.75rem] p-6 sm:p-8 flood" style={{ background: j.colour, color: j.slug === "three-drops" ? "#f7f1e8" : "#221a14" }}>
            <p className="mono opacity-60">{j.date} · {j.read} read</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{j.title}</h2>
            <p className="mt-3 text-lg opacity-85">{j.excerpt}</p>
            {open === j.slug && <div className="mt-5 grid gap-4 text-lg leading-relaxed">{j.body.map((b, i) => <p key={i}>{b}</p>)}</div>}
            <button aria-expanded={open === j.slug} onClick={() => setOpen(open === j.slug ? null : j.slug)}
              className="mt-6 min-h-11 rounded-full bg-neutral-900 px-5 font-bold text-[#f7f1e8]">
              {open === j.slug ? "Close article" : "Read article"}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}

export function AboutPage() {
  const { products, mediaUrl } = useStore();
  const jasmine = products.find(p => p.slug === "jasmine");
  return (
    <main>
      <section className="relative overflow-hidden" style={{ background: "#f2c49b" }}>
        <span className="giant pointer-events-none absolute -right-4 top-6 text-[15vw] opacity-20 select-none" aria-hidden>GRASSE</span>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-16 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="mono">— About brume°</p>
            <h1 className="giant mt-3 text-6xl sm:text-8xl">Mist, made<br />by hand.</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-90">
              Brume means mist. We make six products in Grasse, France — the perfume capital of the world —
              in batches of 400, with twelve ingredients and no fillers. Every product has its own colour,
              so you'll know it on the shelf, in the bag, and at 7am with one eye open.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[["6", "products"], ["12", "ingredients"], ["400", "per batch"]].map(([n, l]) => (
                <div key={l} className="rounded-3xl bg-white/45 p-4"><p className="text-4xl font-black">{n}</p><p className="mono mt-1 opacity-60">{l}</p></div>
              ))}
            </div>
          </div>
          {jasmine && /* eslint-disable-next-line @next/next/no-img-element */
            <img src={src(mediaUrl("jasmine", "flat", img("jasmine", "flat")))} alt="Jasmine Hand Cream flat-lay with jasmine flowers" className="aspect-[4/5] w-full rounded-[2.5rem] object-cover shadow-[0_40px_90px_rgba(34,26,20,.25)]" />}
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        <h2 className="giant text-5xl">How we work</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[["Picked at dawn", "Jasmine and rose are harvested before sunrise, when their scent is strongest, and distilled the same day."],
            ["Small batches", "400 units at a time. When a batch sells out, the next is already in the still — never warehoused for a year."],
            ["Nothing to hide", "Twelve ingredients across the whole range, printed on every page. If it's in the jar, it's on the label."]].map(([t, b]) => (
            <article key={t} className="rounded-[1.75rem] bg-[#fbf7ef] p-6"><h3 className="text-2xl font-extrabold">{t}</h3><p className="mt-3 leading-relaxed text-neutral-700">{b}</p></article>
          ))}
        </div>
        <Link href="/shop/" className="mt-10 inline-block rounded-full bg-neutral-900 px-7 py-3.5 font-bold text-[#f7f1e8]">Shop the six colours</Link>
      </section>
    </main>
  );
}
