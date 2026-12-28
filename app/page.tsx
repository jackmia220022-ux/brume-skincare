"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { INGREDIENTS, JOURNAL, RITUAL, img } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ProductCard, Stars, Heart, src } from "@/lib/ui";

function Hero() {
  const { products, fmt, addToBag, admin, mediaUrl, logEvent } = useStore();
  const [idx, setIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const p = products[idx % products.length] ?? products[0];
  const variant = p.sizes.find(s => s.label === size) ?? p.sizes[1] ?? p.sizes[0];
  const go = (d: number) => { const n = (idx + d + products.length) % products.length; setIdx(n); setSize(null); logEvent("colour-switch", products[n].slug); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null;
  const dark = !!p.dark;
  return (
    <section aria-label={`${p.name} hero`} className={`flood relative overflow-hidden ${dark ? "on-dark" : ""}`} style={{ background: p.colour, color: dark ? "#f7f1e8" : "#221a14" }}>
      <span className="giant pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 whitespace-nowrap text-[19vw] opacity-20 select-none" aria-hidden>{p.word}</span>
      {p.floaters.map((f, i) => (
        <span key={i} aria-hidden className="floaty pointer-events-none absolute text-4xl opacity-70 sm:text-6xl"
          style={{ left: `${[8, 84, 16, 76][i]}%`, top: `${[18, 24, 62, 58][i]}%`, animationDelay: `${i * 0.9}s`, ["--r" as string]: `${i * 24 - 30}deg` }}>{f}</span>
      ))}
      <span className="mono absolute left-4 top-4 hidden sm:block" aria-hidden>+</span>
      <span className="mono absolute right-4 top-4 hidden sm:block" aria-hidden>+</span>
      <p className="mono absolute left-5 top-1/2 hidden -translate-y-1/2 -rotate-90 xl:block" style={{ transformOrigin: "left center" }}>Six products · Six colours</p>
      <div className="relative mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:pt-20">
        <div className="rise order-2 lg:order-1" key={p.slug + "-copy"}>
          <p className="mono">{admin.content.heroKicker}</p>
          <p className="mono mt-2 opacity-60">Nº{p.num} — {p.category} · {variant.label}</p>
          <h1 className="giant mt-4 text-5xl sm:text-7xl">{p.name}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed opacity-85">{p.description}</p>
          <p className="mt-4 font-semibold"><Stars r={p.rating} /> {p.rating.toFixed(1)} · {p.reviews.toLocaleString()} reviews</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {p.ingredients.map(i => <span key={i} className="mono rounded-full border border-current/40 px-3 py-1.5">{i}</span>)}
          </div>
          <p className="mt-6 hidden max-w-sm font-semibold lg:block">{admin.content.heroLine}</p>
        </div>
        <div className="relative order-1 mx-auto w-full max-w-[420px] lg:order-2" key={p.slug + "-img"}>
          <div className="rise overflow-hidden rounded-[2.5rem] shadow-[0_40px_90px_rgba(34,26,20,.28)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(mediaUrl(p.slug, "hero", img(p.slug, "hero")))} alt={`${p.name} surrounded by its ingredients on a ${p.word.toLowerCase()} background`} className="aspect-[4/5] w-full object-cover" />
          </div>
          <span className="mono absolute -right-2 top-6 grid h-20 w-20 rotate-12 place-items-center rounded-full bg-neutral-900 text-center text-[#f7f1e8] shadow-xl">Nº{p.num}<br />Batch 314</span>
          <div className="absolute -left-2 bottom-6"><Heart slug={p.slug} dark={dark} /></div>
        </div>
        <div className="order-3 lg:justify-self-end">
          <div className={`rounded-[1.75rem] p-5 ${dark ? "bg-white/10" : "bg-white/45"} backdrop-blur`}>
            <p className="mono opacity-60">Size</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose size">
              {p.sizes.map(s => (
                <button key={s.label} aria-pressed={variant.label === s.label} disabled={s.stock <= 0} onClick={() => setSize(s.label)}
                  className={`min-h-11 rounded-full px-4 font-bold ${variant.label === s.label ? "bg-neutral-900 text-[#f7f1e8]" : dark ? "bg-white/15" : "bg-white/70"} disabled:line-through disabled:opacity-40`}>
                  {s.label}{s.stock <= 0 ? " · out" : ""}
                </button>
              ))}
            </div>
            <p className="mono mt-3 opacity-60">{variant.sku} · {variant.stock <= 0 ? "Sold out" : variant.stock <= admin.settings.lowStock ? `Only ${variant.stock} left` : "In stock"}</p>
            <div className="mt-4 flex items-center gap-3">
              <p className="text-3xl font-black">{fmt(variant.price)}</p>
              <button disabled={variant.stock <= 0} onClick={() => addToBag(p.slug, variant.label)}
                className="h-13 flex-1 rounded-full bg-neutral-900 px-6 py-3.5 font-bold text-[#f7f1e8] disabled:opacity-40">
                {variant.stock <= 0 ? "Sold out" : "Add to bag"}
              </button>
            </div>
            <Link href={`/product/${p.slug}/`} className="mt-3 block text-center font-semibold underline underline-offset-4">Full product page →</Link>
          </div>
        </div>
      </div>
      <div className="relative flex items-center justify-center gap-3 pb-8">
        <button aria-label="Previous product" onClick={() => go(-1)} className={`grid h-12 w-12 place-items-center rounded-full font-bold ${dark ? "bg-white/15" : "bg-white/60"}`}>←</button>
        <div className="flex gap-2" role="tablist" aria-label="Choose product colour world">
          {products.map((x, i) => (
            <button key={x.slug} role="tab" aria-selected={i === idx} aria-label={`${x.name} — ${x.word.toLowerCase()} world`}
              onClick={() => { setIdx(i); setSize(null); logEvent("colour-switch", x.slug); }}
              className={`h-14 w-14 overflow-hidden rounded-full ${i === idx ? "ring-4 ring-neutral-900 scale-110" : "opacity-70 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(mediaUrl(x.slug, "hero", img(x.slug, "hero")))} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <button aria-label="Next product" onClick={() => go(1)} className={`grid h-12 w-12 place-items-center rounded-full font-bold ${dark ? "bg-white/15" : "bg-white/60"}`}>→</button>
      </div>
    </section>
  );
}

function Shelf() {
  const { products, admin } = useStore();
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="shelf-h">
      <p className="mono">— The shelf</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h2 id="shelf-h" className="giant text-5xl sm:text-7xl">{admin.content.shelfTitle}</h2>
        <p className="max-w-sm text-lg text-neutral-700">{admin.content.shelfNote}</p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map(p => <ProductCard key={p.slug} p={p} />)}
      </div>
    </section>
  );
}

function Ingredients() {
  const { admin } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="bg-[#fbf7ef] py-20" aria-labelledby="ing-h">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="mono">— Inside</p>
        <h2 id="ing-h" className="giant mt-3 text-5xl sm:text-7xl">{admin.content.ingredientsTitle}</h2>
        <div className="mt-8 flex gap-3">
          <button aria-label="Scroll ingredients back" onClick={() => ref.current?.scrollBy({ left: -640, behavior: "smooth" })} className="grid h-12 w-12 place-items-center rounded-full bg-black/5 font-bold">←</button>
          <button aria-label="Scroll ingredients forward" onClick={() => ref.current?.scrollBy({ left: 640, behavior: "smooth" })} className="grid h-12 w-12 place-items-center rounded-full bg-black/5 font-bold">→</button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar mt-6 flex snap-x gap-5 overflow-x-auto px-5 pb-2 sm:px-8" tabIndex={0} aria-label="Ingredient cards, scrollable">
        {INGREDIENTS.map((ing, i) => (
          <article key={ing.name} className="w-[260px] shrink-0 snap-start rounded-[1.75rem] p-6 flood hover:-translate-y-2" style={{ background: ing.colour, color: i === 4 ? "#f7f1e8" : "#221a14", transition: "transform .5s cubic-bezier(.2,.8,.2,1)" }}>
            <p className="text-5xl" aria-hidden>{ing.emoji}</p>
            <h3 className="mt-8 text-2xl font-extrabold tracking-tight">{ing.name}</h3>
            <p className="mono mt-1 opacity-60">{ing.from}</p>
            <p className="mt-3 leading-relaxed opacity-85">{ing.note}</p>
            <p className="mono mt-6 opacity-50">{String(i + 1).padStart(2, "0")} / 12</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Ritual() {
  const { products, admin, mediaUrl } = useStore();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach(el => el && ob.observe(el));
    return () => ob.disconnect();
  }, []);
  const current = products.find(p => p.slug === RITUAL[active].slug) ?? products[0];
  return (
    <section aria-labelledby="ritual-h" className="flood relative" style={{ background: current?.colour ?? "#c9e7d0", color: current?.dark ? "#f7f1e8" : "#221a14" }}>
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <p className="mono">— The ritual · Four steps</p>
        <h2 id="ritual-h" className="giant mt-3 text-5xl sm:text-7xl">{admin.content.ritualTitle}</h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div className="grid gap-[38vh] py-[10vh]">
            {RITUAL.map((r, i) => {
              const p = products.find(x => x.slug === r.slug);
              return (
                <article key={r.step} data-i={i} ref={el => { refs.current[i] = el; }}
                  className={`max-w-md transition-opacity duration-500 ${active === i ? "opacity-100" : "opacity-35"}`}>
                  <p className="mono">Step {r.step} — {p?.name}</p>
                  <h3 className="giant mt-3 text-5xl sm:text-6xl">{r.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed opacity-85">{r.note}</p>
                  {p && <Link href={`/product/${p.slug}/`} className="mt-5 inline-block rounded-full bg-neutral-900 px-6 py-3 font-bold text-[#f7f1e8]">Shop {p.name}</Link>}
                </article>
              );
            })}
          </div>
          <div className="relative hidden lg:block">
            <div className="sticky top-32 overflow-hidden rounded-[2.5rem] shadow-[0_40px_90px_rgba(34,26,20,.25)]">
              {current && /* eslint-disable-next-line @next/next/no-img-element */
                <img key={current.slug} src={src(mediaUrl(current.slug, "hero", img(current.slug, "hero")))} alt={`${current.name}, ritual step ${RITUAL[active].step}`} className="rise aspect-[4/5] w-full object-cover" />}
              <span className="giant pointer-events-none absolute left-5 top-4 text-7xl opacity-25" aria-hidden>{current?.word}</span>
            </div>
          </div>
        </div>
        <div className="sticky bottom-5 mt-4 flex justify-center gap-2" role="tablist" aria-label="Ritual steps">
          {RITUAL.map((r, i) => (
            <button key={r.step} role="tab" aria-selected={active === i} aria-label={`Step ${r.step}: ${r.title}`}
              onClick={() => refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className={`min-h-11 rounded-full px-4 font-bold backdrop-blur ${active === i ? "bg-neutral-900 text-[#f7f1e8]" : "bg-white/50 text-neutral-900"}`}>
              {r.step} {r.title.replace(".", "")}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function JournalTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="journal-h">
      <p className="mono">— Journal</p>
      <h2 id="journal-h" className="giant mt-3 text-5xl sm:text-7xl">Notes from<br />the still room.</h2>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {JOURNAL.map(j => (
          <Link key={j.slug} href="/journal/" className="group rounded-[1.75rem] p-6 flood hover:-translate-y-1.5" style={{ background: j.colour, color: j.slug === "three-drops" ? "#f7f1e8" : "#221a14", transition: "transform .45s" }}>
            <p className="mono opacity-60">{j.date} · {j.read}</p>
            <h3 className="mt-4 text-3xl font-extrabold tracking-tight">{j.title}</h3>
            <p className="mt-3 leading-relaxed opacity-85">{j.excerpt}</p>
            <p className="mt-6 font-bold underline underline-offset-4">Read →</p>
          </Link>
        ))}
      </div>
      <div className="mt-14 overflow-hidden rounded-full bg-neutral-900 py-3.5 text-[#f7f1e8]" aria-hidden>
        <div className="marquee flex w-max gap-8 whitespace-nowrap font-bold">
          {[0, 1].map(k => <span key={k}>JASMINE ✿ DEW ◍ CLOUD ☁ ROSE ❀ NIGHT ☾ MILK ◌&nbsp;&nbsp;·&nbsp;&nbsp;FREE SHIPPING OVER $60&nbsp;&nbsp;·&nbsp;&nbsp;30-DAY RETURNS&nbsp;&nbsp;·&nbsp;&nbsp;</span>)}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return <main><Hero /><Shelf /><Ingredients /><Ritual /><JournalTeaser /></main>;
}
