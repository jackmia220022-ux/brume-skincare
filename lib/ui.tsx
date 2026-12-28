"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { img, type Product } from "./data";
import { useStore, money, type Currency } from "./store";

export const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const src = (p: string) => (p.startsWith("http") || p.startsWith("data:") ? p : BP + p);
export const Stars = ({ r }: { r: number }) => <span aria-label={`Rated ${r} out of 5`} className="tracking-tight">{"★".repeat(Math.round(r))}<span className="opacity-40">{"★".repeat(5 - Math.round(r))}</span></span>;
export const Heart = ({ slug, dark }: { slug: string; dark?: boolean }) => {
  const { wishlist, toggleWish } = useStore(); const on = wishlist.includes(slug);
  return <button aria-label={on ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={on} onClick={(e) => { e.preventDefault(); toggleWish(slug); }}
    className={`grid h-11 w-11 place-items-center rounded-full text-lg ${dark ? "bg-white/15 text-white" : "bg-black/5"}`}>{on ? "♥" : "♡"}</button>;
};

export function useClock() {
  const [now, setNow] = useState("");
  useEffect(() => { const f = () => setNow(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })); f(); const i = setInterval(f, 20000); return () => clearInterval(i); }, []);
  return now;
}

function Header() {
  const { bag, wishlist, setOverlay, currency, setCurrency, admin } = useStore();
  const clock = useClock(); const path = usePathname();
  const count = bag.reduce((a, l) => a + l.qty, 0);
  const nav = [["Shop", "/shop/"], ["Face", "/face/"], ["Hands", "/hands/"], ["Journal", "/journal/"], ["About", "/about/"]] as const;
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center gap-2 rounded-full bg-[#fbf7ef]/90 py-2 pl-4 pr-2 shadow-[0_10px_40px_rgba(34,26,20,.12)] backdrop-blur sm:gap-4 sm:pl-6">
        <Link href="/" className="text-2xl font-black tracking-tight" aria-label="Brume home">{admin.settings.storeName}</Link>
        <nav aria-label="Main" className="ml-1 hidden items-center gap-1 lg:flex">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold ${path === href ? "bg-neutral-900 text-[#f7f1e8]" : "hover:bg-black/5"}`}>{label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="mono hidden lg:block" aria-label={`Local time ${clock}`}>NOW {clock || "--:--"}</span>
          <select aria-label="Currency" value={currency} onChange={e => setCurrency(e.target.value as Currency)}
            className="hidden h-11 rounded-full bg-black/5 px-2 text-sm font-semibold min-[480px]:block">
            <option value="USD">$ USD</option><option value="EUR">€ EUR</option><option value="BDT">৳ BDT</option>
          </select>
          <button aria-label="Search" onClick={() => setOverlay("search")} className="grid h-11 w-11 place-items-center rounded-full hover:bg-black/5 text-lg">⌕</button>
          <button aria-label={`Wishlist, ${wishlist.length} saved`} onClick={() => setOverlay("wishlist")} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-black/5 text-lg">♡
            {wishlist.length > 0 && <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-neutral-900 px-1 text-[11px] font-bold text-white">{wishlist.length}</span>}
          </button>
          <button aria-label="Account" onClick={() => setOverlay("account")} className="hidden h-11 w-11 place-items-center rounded-full hover:bg-black/5 text-lg sm:grid">○</button>
          <button onClick={() => setOverlay("bag")} className="h-11 rounded-full bg-neutral-900 px-4 font-semibold text-[#f7f1e8]">Bag {count}</button>
        </div>
      </div>
      <nav aria-label="Mobile" className="mx-auto mt-2 flex max-w-7xl gap-1 overflow-x-auto no-scrollbar lg:hidden">
        {nav.map(([label, href]) => (
          <Link key={href} href={href} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold ${path === href ? "bg-neutral-900 text-[#f7f1e8]" : "bg-[#fbf7ef]/90"}`}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}

function Footer() {
  const { admin, currency, setCurrency } = useStore();
  return (
    <footer className="mt-0 bg-neutral-900 text-[#f7f1e8]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-3">
        <div>
          <p className="text-4xl font-black">{admin.settings.storeName}</p>
          <p className="mt-3 max-w-xs text-white/70">{admin.content.footerLine}</p>
          <p className="mono mt-4 text-white/50">Batch 314 — Grasse, FR</p>
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2 font-semibold">
          <Link href="/shop/">Shop all six</Link><Link href="/face/">Face</Link><Link href="/hands/">Hands</Link>
          <Link href="/journal/">Journal</Link><Link href="/about/">About</Link><Link href="/admin/" className="text-white/60">Admin</Link>
        </nav>
        <div>
          <p className="mono text-white/50">Currency</p>
          <div className="mt-3 flex gap-2" role="group" aria-label="Currency">
            {(["USD", "EUR", "BDT"] as Currency[]).map(c => (
              <button key={c} aria-pressed={currency === c} onClick={() => setCurrency(c)}
                className={`h-11 rounded-full px-4 font-semibold ${currency === c ? "bg-[#f7f1e8] text-neutral-900" : "bg-white/10"}`}>{c === "USD" ? "$" : c === "EUR" ? "€" : "৳"} {c}</button>
            ))}
          </div>
          <p className="mt-5 text-sm text-white/60">Free shipping over $60 · 30-day returns, even if it's open.</p>
          <p className="mt-2 text-sm text-white/40">Concept storefront inspired by the Brume reel. Demo checkout — no real payments.</p>
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ p, large }: { p: Product; large?: boolean }) {
  const { fmt, mediaUrl } = useStore();
  const base = p.sizes[1] ?? p.sizes[0];
  return (
    <article className="shelf-card group relative overflow-hidden rounded-[1.75rem] flood" style={{ background: p.colour, color: p.dark ? "#f7f1e8" : "#221a14" }}>
      <Link href={`/product/${p.slug}/`} className="block" aria-label={`${p.name}, from ${fmt(p.sizes[0].price)}`}>
        <div className="relative aspect-[4/5] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src(mediaUrl(p.slug, "hero", img(p.slug, "hero")))} alt={`${p.name} on its ${p.word.toLowerCase()} colour background`} loading="lazy" className="h-full w-full object-cover" />
          <span className="mono absolute left-4 top-4 rounded-full bg-black/10 px-3 py-1.5 backdrop-blur">Nº{p.num}</span>
          <span className="giant pointer-events-none absolute -bottom-3 left-3 text-6xl opacity-25" aria-hidden>{p.word}</span>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h3 className={`${large ? "text-3xl" : "text-2xl"} font-extrabold tracking-tight`}>{p.name}</h3>
              <p className="mt-1 opacity-70">{p.tagline}</p></div>
            <p className="font-bold">{fmt(base.price)}</p>
          </div>
          <div className="ing mt-4 flex flex-wrap gap-1.5">
            {p.ingredients.map(i => <span key={i} className="mono rounded-full border border-current/30 px-2.5 py-1">{i}</span>)}
          </div>
          <p className="mono mt-4 opacity-60">{p.category} · {p.sizes.map(s => s.label).join(" / ")}</p>
        </div>
      </Link>
      <div className="absolute right-3 top-3"><Heart slug={p.slug} dark={p.dark} /></div>
    </article>
  );
}

function Drawer({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>("button,input,select,textarea,a[href]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const els = [...ref.current.querySelectorAll<HTMLElement>("button,input,select,textarea,a[href]")].filter(el => !el.hasAttribute("disabled"));
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 h-full w-full bg-neutral-950/50 backdrop-blur-[2px]" />
      <div ref={ref} className={`absolute bottom-0 right-0 top-0 flex w-full ${wide ? "max-w-xl" : "max-w-md"} flex-col bg-[#fbf7ef] shadow-2xl`}>
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
          <button onClick={onClose} aria-label={`Close ${title}`} className="grid h-11 w-11 place-items-center rounded-full bg-black/5 text-xl">✕</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-8">{children}</div>
      </div>
    </div>
  );
}

export function bagTotals(bag: { price: number; qty: number }[], promoPct: number, settings: { shipFee: number; freeShip: number; taxPct: number }) {
  const subtotal = money(bag.reduce((a, l) => a + l.price * l.qty, 0));
  const discount = money(subtotal * promoPct / 100);
  const shipping = subtotal === 0 || subtotal - discount >= settings.freeShip ? 0 : settings.shipFee;
  const tax = money((subtotal - discount) * settings.taxPct / 100);
  return { subtotal, discount, shipping, tax, total: money(subtotal - discount + shipping + tax) };
}

function BagDrawer() {
  const { bag, setQty, fmt, admin, setOverlay, allProducts, mediaUrl } = useStore();
  const [code, setCode] = useState(""); const [promo, setPromo] = useState(""); const [err, setErr] = useState("");
  const applied = admin.promos.find(p => p.code === promo);
  const t = bagTotals(bag, applied?.pct ?? 0, admin.settings);
  const toFree = Math.max(0, admin.settings.freeShip - (t.subtotal - t.discount));
  const apply = () => {
    const p = admin.promos.find(x => x.code.toUpperCase() === code.trim().toUpperCase());
    if (!p) return setErr("That code doesn't exist. Try BRUME10.");
    if (!p.active) return setErr("That code is switched off.");
    if (p.expiry && new Date(p.expiry) < new Date()) return setErr("That code has expired.");
    if (t.subtotal < p.minSpend) return setErr(`Spend at least ${fmt(p.minSpend)} to use ${p.code}.`);
    setPromo(p.code); setErr("");
  };
  return (
    <Drawer title={`Your bag ${bag.length ? `(${bag.reduce((a, l) => a + l.qty, 0)})` : ""}`} onClose={() => setOverlay(null)}>
      {bag.length === 0 ? (
        <div className="py-10 text-center"><p className="text-5xl" aria-hidden>◌</p>
          <p className="mt-4 font-bold">Your bag is empty.</p><p className="mt-1 text-neutral-600">Six colours are waiting on the shelf.</p>
          <Link href="/shop/" onClick={() => setOverlay(null)} className="mt-6 inline-block rounded-full bg-neutral-900 px-6 py-3 font-semibold text-[#f7f1e8]">Shop the six</Link></div>
      ) : (<>
        <div className="rounded-2xl bg-black/5 p-4" role="status">
          <p className="text-sm font-semibold">{toFree > 0 ? `${fmt(toFree)} away from free shipping` : "Free shipping unlocked ✓"}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-neutral-900 transition-all" style={{ width: `${Math.min(100, (t.subtotal - t.discount) / admin.settings.freeShip * 100)}%` }} /></div>
        </div>
        <ul className="mt-5 grid gap-4">
          {bag.map(l => { const p = allProducts.find(x => x.slug === l.slug)!; return (
            <li key={l.key} className="flex gap-4 rounded-3xl p-3 flood" style={{ background: p.soft }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(mediaUrl(p.slug, "hero", img(p.slug, "hero")))} alt="" className="h-24 w-20 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2"><p className="font-extrabold">{p.name}</p><p className="font-bold">{fmt(l.price * l.qty)}</p></div>
                <p className="mono mt-1 opacity-60">{l.size} · {l.sku}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button aria-label="Decrease quantity" onClick={() => setQty(l.key, l.qty - 1)} className="grid h-11 w-11 place-items-center rounded-full bg-white/70 font-bold">−</button>
                  <span aria-label={`Quantity ${l.qty}`} className="w-6 text-center font-bold">{l.qty}</span>
                  <button aria-label="Increase quantity" onClick={() => setQty(l.key, l.qty + 1)} className="grid h-11 w-11 place-items-center rounded-full bg-white/70 font-bold">+</button>
                  <button onClick={() => setQty(l.key, 0)} className="ml-auto min-h-11 px-2 text-sm font-semibold underline">Remove</button>
                </div>
              </div>
            </li>); })}
        </ul>
        <form className="mt-6 flex gap-2" onSubmit={e => { e.preventDefault(); apply(); }}>
          <label className="sr-only" htmlFor="promo">Promo code</label>
          <input id="promo" value={code} onChange={e => setCode(e.target.value)} placeholder="Promo code (BRUME10)" className="h-12 min-w-0 flex-1 rounded-full border border-black/15 bg-white px-4" />
          <button className="h-12 rounded-full bg-neutral-900 px-5 font-semibold text-[#f7f1e8]">Apply</button>
        </form>
        {err && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{err}</p>}
        {applied && <p role="status" className="mt-2 text-sm font-semibold text-green-800">{applied.code} applied — {applied.pct}% off.</p>}
        <dl className="mt-6 grid gap-2 border-t border-black/10 pt-5 text-[15px]">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{fmt(t.subtotal)}</dd></div>
          {t.discount > 0 && <div className="flex justify-between text-green-800"><dt>Promo {promo}</dt><dd>−{fmt(t.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd className="font-semibold">{t.shipping === 0 ? "Free" : fmt(t.shipping)}</dd></div>
          {t.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{fmt(t.tax)}</dd></div>}
          <div className="flex justify-between text-xl font-extrabold"><dt>Total</dt><dd>{fmt(t.total)}</dd></div>
        </dl>
        <button onClick={() => setOverlay(`checkout:${promo}`)} className="mt-6 h-14 w-full rounded-full bg-neutral-900 text-lg font-bold text-[#f7f1e8]">Checkout · {fmt(t.total)}</button>
        <p className="mono mt-3 text-center opacity-50">Demo checkout — no real payment</p>
      </>)}
    </Drawer>
  );
}

function CheckoutDrawer({ promoCode }: { promoCode: string }) {
  const { bag, fmt, admin, setOverlay, clearBag, setAdmin, allProducts, currency, logEvent } = useStore();
  const [form, setForm] = useState({ name: "", email: "", address: "", city: "", card: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [orderId, setOrderId] = useState("");
  const promo = admin.promos.find(p => p.code === promoCode);
  const t = bagTotals(bag, promo?.pct ?? 0, admin.settings);
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = "Please add your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = "That email doesn't look right.";
    if (form.address.trim().length < 6) er.address = "Please add your street address.";
    if (form.city.trim().length < 2) er.city = "Please add your city.";
    if (form.card.replace(/\D/g, "").length < 12) er.card = "Demo card needs at least 12 digits (try 4242 4242 4242 4242).";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => {
      const id = "BR-" + Math.floor(100000 + Math.random() * 900000);
      const order = {
        id, date: new Date().toISOString(), name: form.name, email: form.email, address: form.address, city: form.city,
        lines: bag.map(l => ({ ...l, name: allProducts.find(p => p.slug === l.slug)?.name ?? l.slug })),
        ...t, promo: promoCode, currency, status: "Pending",
      };
      setAdmin(a => ({ ...a, orders: [order, ...a.orders], promos: a.promos.map(p => p.code === promoCode ? { ...p, uses: p.uses + 1 } : p) }), `Order ${id} placed`);
      logEvent("order", id); setOrderId(id); clearBag(); setBusy(false);
    }, 700);
  };
  const field = (key: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label htmlFor={`co-${key}`} className="mono">{label}</label>
      <input id={`co-${key}`} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} aria-invalid={!!errors[key]}
        className="mt-1.5 h-12 w-full rounded-2xl border border-black/15 bg-white px-4" {...props} />
      {errors[key] && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors[key]}</p>}</div>
  );
  return (
    <Drawer title={orderId ? "Order placed" : "Checkout"} onClose={() => setOverlay(null)} wide>
      {orderId ? (
        <div className="py-8 text-center"><p className="text-6xl" aria-hidden>✿</p>
          <h3 className="mt-4 text-3xl font-extrabold">Merci, {form.name.split(" ")[0]}.</h3>
          <p className="mt-2 text-neutral-700">Order <strong>{orderId}</strong> is in. This was a demo — no payment was taken and nothing ships, but the order is saved in the admin panel.</p>
          <button onClick={() => setOverlay(null)} className="mt-7 rounded-full bg-neutral-900 px-7 py-3.5 font-semibold text-[#f7f1e8]">Keep browsing</button></div>
      ) : bag.length === 0 ? <p className="py-8 text-center font-semibold">Your bag is empty.</p> : (
        <form onSubmit={submit} noValidate className="grid gap-4">
          <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-900">Demo checkout — no real payment, no real Shopify. Use any details; card 4242… works.</p>
          {field("name", "Full name", { autoComplete: "name", placeholder: "Camille Roux" })}
          {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
          {field("address", "Street address", { autoComplete: "street-address", placeholder: "14 Rue des Orangers" })}
          {field("city", "City", { autoComplete: "address-level2", placeholder: "Grasse" })}
          {field("card", "Demo card number", { inputMode: "numeric", placeholder: "4242 4242 4242 4242" })}
          <dl className="grid gap-1.5 border-t border-black/10 pt-4">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{fmt(t.subtotal)}</dd></div>
            {t.discount > 0 && <div className="flex justify-between text-green-800"><dt>{promoCode}</dt><dd>−{fmt(t.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{t.shipping === 0 ? "Free" : fmt(t.shipping)}</dd></div>
            {t.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{fmt(t.tax)}</dd></div>}
            <div className="flex justify-between text-xl font-extrabold"><dt>Total</dt><dd>{fmt(t.total)}</dd></div>
          </dl>
          <button disabled={busy} className="h-14 rounded-full bg-neutral-900 text-lg font-bold text-[#f7f1e8] disabled:opacity-50">{busy ? "Placing order…" : `Pay ${fmt(t.total)} (demo)`}</button>
        </form>
      )}
    </Drawer>
  );
}

function SearchDrawer() {
  const { products, setOverlay, fmt, mediaUrl } = useStore();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return products;
    return products.filter(p => [p.name, p.category, p.word, ...p.ingredients, ...p.tags].join(" ").toLowerCase().includes(s));
  }, [q, products]);
  return (
    <Drawer title="Search" onClose={() => setOverlay(null)} wide>
      <label className="sr-only" htmlFor="search">Search products and ingredients</label>
      <input id="search" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Try “rose”, “squalane”, “hands”…"
        className="h-14 w-full rounded-full border border-black/15 bg-white px-5 text-lg" />
      {results.length === 0 ? <p className="py-10 text-center font-semibold" role="status">Nothing in that colour. Try “rose” or “cloud”.</p> : (
        <ul className="mt-5 grid gap-3">{results.map(p => (
          <li key={p.slug}><Link href={`/product/${p.slug}/`} onClick={() => setOverlay(null)} className="flex items-center gap-4 rounded-3xl p-3 flood" style={{ background: p.soft }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(mediaUrl(p.slug, "hero", img(p.slug, "hero")))} alt="" className="h-20 w-16 rounded-2xl object-cover" />
            <span className="flex-1"><span className="block text-lg font-extrabold">{p.name}</span>
              <span className="mono opacity-60">{p.category} · {p.ingredients.join(" · ")}</span></span>
            <span className="font-bold">{fmt(p.sizes[0].price)}+</span></Link></li>))}
        </ul>)}
    </Drawer>
  );
}

function AccountDrawer() {
  const { setOverlay, showToast } = useStore();
  const [email, setEmail] = useState(""); const [err, setErr] = useState(""); const [done, setDone] = useState(false);
  return (
    <Drawer title="Account" onClose={() => setOverlay(null)}>
      {done ? <div className="py-8 text-center"><p className="text-5xl" aria-hidden>✿</p>
        <p className="mt-4 font-bold">You're on the list (demo).</p>
        <p className="mt-1 text-neutral-600">A real store would email {email} a sign-in link. Here, nothing leaves your browser.</p></div>
      : <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("That email doesn't look right.");
          setDone(true); showToast("Demo account saved locally."); }}>
          <p className="text-neutral-700">Demo account — no password, no server. A real Brume would use email sign-in links.</p>
          <div><label htmlFor="acc-email" className="mono">Email</label>
            <input id="acc-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              className="mt-1.5 h-12 w-full rounded-2xl border border-black/15 bg-white px-4" />
            {err && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{err}</p>}</div>
          <button className="h-13 rounded-full bg-neutral-900 py-3.5 font-bold text-[#f7f1e8]">Email me a sign-in link (demo)</button>
          <Link href="/admin/" onClick={() => setOverlay(null)} className="text-center font-semibold underline">Open the admin panel →</Link>
        </form>}
    </Drawer>
  );
}

function WishlistDrawer() {
  const { wishlist, products, setOverlay, fmt, mediaUrl, toggleWish } = useStore();
  const items = products.filter(p => wishlist.includes(p.slug));
  return (
    <Drawer title="Wishlist" onClose={() => setOverlay(null)}>
      {items.length === 0 ? <p className="py-10 text-center font-semibold">Nothing saved yet. Tap a ♡ on any product.</p> :
        <ul className="grid gap-3">{items.map(p => (
          <li key={p.slug} className="flex items-center gap-4 rounded-3xl p-3 flood" style={{ background: p.soft }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(mediaUrl(p.slug, "hero", img(p.slug, "hero")))} alt="" className="h-20 w-16 rounded-2xl object-cover" />
            <Link href={`/product/${p.slug}/`} onClick={() => setOverlay(null)} className="flex-1"><span className="block font-extrabold">{p.name}</span>
              <span className="text-sm opacity-70">from {fmt(p.sizes[0].price)}</span></Link>
            <button onClick={() => toggleWish(p.slug)} aria-label={`Remove ${p.name} from wishlist`} className="grid h-11 w-11 place-items-center rounded-full bg-white/70">✕</button>
          </li>))}</ul>}
    </Drawer>
  );
}

export function Chrome({ children }: { children: React.ReactNode }) {
  const { overlay, setOverlay, toast, admin, logEvent } = useStore();
  const path = usePathname();
  useEffect(() => { logEvent("view", path); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  const isAdmin = path.startsWith("/admin");
  return (
    <>
      {admin.settings.demoBanner && !isAdmin && (
        <div className="bg-neutral-900 py-2 text-center text-[#f7f1e8]"><p className="mono">Free shipping over $60 · 30-day returns · Demo store</p></div>
      )}
      {!isAdmin && <Header />}
      {children}
      {!isAdmin && <Footer />}
      {overlay === "bag" && <BagDrawer />}
      {overlay?.startsWith("checkout") && <CheckoutDrawer promoCode={overlay.split(":")[1] ?? ""} />}
      {overlay === "search" && <SearchDrawer />}
      {overlay === "account" && <AccountDrawer />}
      {overlay === "wishlist" && <WishlistDrawer />}
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-neutral-900 px-5 py-3 font-semibold text-[#f7f1e8] shadow-2xl">{toast}</div>}
    </>
  );
}

export function Gallery({ p }: { p: Product }) {
  const { mediaUrl, mediaAlt } = useStore();
  const kinds = ["hero", "texture", "flat"] as const;
  const labels = { hero: "Product", texture: "Texture", flat: "Flat-lay" };
  const [i, setI] = useState(0); const [zoom, setZoom] = useState(false);
  const touch = useRef<number | null>(null);
  useEffect(() => { setI(0); }, [p.slug]);
  const go = (d: number) => setI(v => (v + d + kinds.length) % kinds.length);
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(false); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.addEventListener("keydown", onKey); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  const kind = kinds[i];
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] flood" style={{ background: p.colour }}
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => { if (touch.current !== null) { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); } touch.current = null; }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={kind} src={src(mediaUrl(p.slug, kind, img(p.slug, kind)))} alt={mediaAlt(p.slug, kind, `${p.name} — ${labels[kind].toLowerCase()} photo`)} className="rise h-full w-full object-cover" />
        <span className="giant pointer-events-none absolute left-4 top-3 text-6xl opacity-25 sm:text-7xl" style={{ color: p.dark ? "#f7f1e8" : "#221a14" }} aria-hidden>{p.word}</span>
        <button aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 font-bold">←</button>
        <button aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 font-bold">→</button>
        <button onClick={() => setZoom(true)} className="mono absolute bottom-4 right-4 rounded-full bg-white/85 px-3.5 py-2.5">Tap to zoom · {i + 1}/{kinds.length}</button>
        <span className="mono absolute bottom-4 left-4 rounded-full bg-black/25 px-3 py-2 text-white">{labels[kind]}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3" role="tablist" aria-label="Product photos">
        {kinds.map((k, idx) => (
          <button key={k} role="tab" aria-selected={i === idx} aria-label={`${labels[k]} photo`} onClick={() => setI(idx)}
            className={`overflow-hidden rounded-2xl ${i === idx ? "ring-4 ring-neutral-900" : "opacity-70 hover:opacity-100"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src(mediaUrl(p.slug, k, img(p.slug, k)))} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <span className="mono block bg-[#fbf7ef] py-1.5">{labels[k]}</span>
          </button>
        ))}
      </div>
      {zoom && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-neutral-950/92 p-4" role="dialog" aria-modal="true" aria-label={`${p.name} photo zoom`}>
          <button aria-label="Close zoom" onClick={() => setZoom(false)} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white text-xl font-bold">✕</button>
          <button aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white font-bold">←</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src(mediaUrl(p.slug, kind, img(p.slug, kind)))} alt={mediaAlt(p.slug, kind, `${p.name} ${labels[kind]}`)} className="max-h-[88vh] w-auto rounded-3xl object-contain" />
          <button aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white font-bold">→</button>
          <p className="mono absolute bottom-5 text-white">{labels[kind]} · {i + 1}/{kinds.length}</p>
        </div>
      )}
    </div>
  );
}
export { useRouter };
