"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, img, type Promo } from "@/lib/data";
import { useStore, type AdminData } from "@/lib/store";
import { src } from "@/lib/ui";

const SECTIONS = ["Dashboard", "Products", "Variants & Inventory", "Media", "Orders", "Customers", "Promotions", "Content", "Settings", "Analytics & Activity", "Backup"] as const;
const inputCls = "h-11 w-full rounded-xl border border-black/15 bg-white px-3";
const btnCls = "min-h-11 rounded-full bg-neutral-900 px-4 font-semibold text-[#f7f1e8] disabled:opacity-40";
const ghostCls = "min-h-11 rounded-full bg-black/5 px-4 font-semibold";
const cardCls = "rounded-3xl bg-[#fbf7ef] p-5 shadow-[0_8px_30px_rgba(34,26,20,.06)]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-1.5"><span className="mono opacity-60">{label}</span>{children}</label>;
}
function Bars({ rows }: { rows: [string, number, string][] }) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return <div className="grid gap-3">{rows.map(([label, v, display]) => (
    <div key={label}><div className="flex justify-between gap-3 text-sm"><span className="font-semibold">{label}</span><span>{display}</span></div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-neutral-900" style={{ width: `${v / max * 100}%` }} /></div></div>
  ))}</div>;
}

export default function AdminClient() {
  const { admin, setAdmin, allProducts, fmt, showToast, wishlist } = useStore();
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => { if (sessionStorage.getItem("brume-admin") === "1") setUnlocked(true); }, []);
  const [pin, setPin] = useState(""); const [pinErr, setPinErr] = useState(""); const [attempts, setAttempts] = useState(0);
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Dashboard");
  const [orderQuery, setOrderQuery] = useState(""); const [orderStatus, setOrderStatus] = useState("All");
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const [custQuery, setCustQuery] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const mediaTarget = useRef<string>("");

  const orders = admin.orders;
  const liveOrders = orders.filter(o => o.status !== "Cancelled");
  const revenue = liveOrders.reduce((a, o) => a + o.total, 0);
  const lowStock = allProducts.flatMap(p => p.sizes.filter(s => s.stock <= admin.settings.lowStock).map(s => ({ p, s })));
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; email: string; orders: number; spent: number; last: string }>();
    for (const o of orders) {
      const c = map.get(o.email) ?? { name: o.name, email: o.email, orders: 0, spent: 0, last: o.date };
      c.orders++; if (o.status !== "Cancelled") c.spent += o.total; if (o.date > c.last) c.last = o.date;
      map.set(o.email, c);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders]);

  if (!unlocked) {
    return (
      <main className="grid min-h-screen place-items-center px-5" style={{ background: "#f2c49b" }}>
        <form className="w-full max-w-sm rounded-[2rem] bg-[#fbf7ef] p-8 shadow-2xl" onSubmit={e => {
          e.preventDefault();
          if (pin === "2468") { sessionStorage.setItem("brume-admin", "1"); setUnlocked(true); }
          else { setAttempts(a => a + 1); setPinErr(attempts >= 2 ? "Still wrong. Demo PIN hint: 2468." : "Wrong PIN. (Demo hint: 2468)"); }
        }}>
          <p className="text-4xl font-black">brume°</p>
          <p className="mono mt-1 opacity-60">Admin · Demo</p>
          <h1 className="mt-5 text-2xl font-extrabold">Enter demo PIN</h1>
          <p className="mt-2 text-sm text-neutral-600">This PIN is a demo gate, not security. Data lives only in this browser; a real store needs backend auth, a database and payments.</p>
          <label className="mt-5 grid gap-1.5"><span className="mono opacity-60">PIN (2468)</span>
            <input autoFocus inputMode="numeric" type="password" value={pin} onChange={e => setPin(e.target.value)} aria-invalid={!!pinErr}
              className="h-13 rounded-2xl border border-black/15 bg-white px-4 py-3 text-xl tracking-[.4em]" placeholder="••••" /></label>
          {pinErr && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{pinErr}</p>}
          <button className="mt-5 h-13 w-full rounded-full bg-neutral-900 py-3.5 font-bold text-[#f7f1e8]">Unlock admin</button>
          <Link href="/" className="mt-4 block text-center font-semibold underline">← Back to store</Link>
        </form>
      </main>
    );
  }

  const editProduct = (slug: string, patch: Partial<AdminData["productEdits"][string]>, audit: string) =>
    setAdmin(a => ({ ...a, productEdits: { ...a.productEdits, [slug]: { ...a.productEdits[slug], ...patch } } }), audit);

  const download = (name: string, text: string, type = "application/json") => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
    URL.revokeObjectURL(a.href);
  };
  const exportCsv = () => {
    const rows = [["Order", "Date", "Customer", "Email", "City", "Items", "Promo", "Total USD", "Status", "Sample"],
      ...orders.map(o => [o.id, o.date, o.name, o.email, o.city, o.lines.map(l => `${l.name} ${l.size} x${l.qty}`).join("; "), o.promo, o.total.toFixed(2), o.status, o.sample ? "sample" : ""])];
    download("brume-orders.csv", rows.map(r => r.map(c => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n"), "text/csv");
    showToast("Orders CSV downloaded.");
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-neutral-900 text-[#f7f1e8] lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-3 px-5 py-5 lg:block">
          <div><p className="text-3xl font-black">brume°</p><p className="mono text-white/50">Admin · Demo</p></div>
          <div className="ml-auto flex gap-2 lg:ml-0 lg:mt-5">
            <Link href="/" className="grid min-h-11 place-items-center rounded-full bg-white/10 px-4 font-semibold">View store ↗</Link>
            <button onClick={() => { sessionStorage.removeItem("brume-admin"); setUnlocked(false); }} className="min-h-11 rounded-full bg-white/10 px-4 font-semibold">Lock</button>
          </div>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1.5 overflow-x-auto no-scrollbar px-4 pb-4 lg:grid lg:overflow-visible">
          {SECTIONS.map(s => (
            <button key={s} aria-current={section === s ? "page" : undefined} onClick={() => setSection(s)}
              className={`flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-full px-4 text-left font-semibold lg:w-full ${section === s ? "bg-[#f7f1e8] text-neutral-900" : "text-white/80 hover:bg-white/10"}`}>
              {s}
              {s === "Variants & Inventory" && lowStock.length > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-amber-500 px-1 text-xs font-black text-neutral-900">{lowStock.length}</span>}
              {s === "Orders" && orders.some(o => o.status === "Pending") && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-amber-500 px-1 text-xs font-black text-neutral-900">{orders.filter(o => o.status === "Pending").length}</span>}
            </button>
          ))}
        </nav>
        <p className="hidden px-5 pb-6 text-sm leading-relaxed text-white/45 lg:block">Demo admin — edits, orders and uploads stay in this browser and reflect on the storefront here. The PIN is not security.</p>
      </aside>

      <main className="min-w-0 px-4 py-7 sm:px-7">
        <h1 className="giant text-4xl sm:text-5xl">{section}</h1>
        <p className="mt-2 max-w-2xl text-neutral-600">Sample orders are marked. Real demo-checkout orders join them. Changes save instantly to this browser.</p>

        {section === "Dashboard" && (
          <div className="mt-7 grid gap-5">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
              {[["Revenue", fmt(revenue), `${liveOrders.length} orders excl. cancelled`], ["Orders", String(orders.length), `${orders.filter(o => o.status === "Pending").length} pending`],
                ["Avg order", fmt(liveOrders.length ? revenue / liveOrders.length : 0), "per non-cancelled order"],
                ["Wishlist saves", String(wishlist.length + admin.events.filter(e => e.type === "wishlist").length), "this browser"],
                ["Low stock", String(lowStock.length), `sizes at or below ${admin.settings.lowStock}`]].map(([t, v, sub]) => (
                <div key={t} className={cardCls}><p className="mono opacity-50">{t}</p><p className="mt-2 text-3xl font-black">{v}</p><p className="mt-1 text-sm text-neutral-500">{sub}</p></div>
              ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              <div className={cardCls}><h2 className="mb-4 text-xl font-extrabold">Sales by colour</h2>
                <Bars rows={PRODUCTS.map(p => { const v = liveOrders.flatMap(o => o.lines).filter(l => l.slug === p.slug).reduce((a, l) => a + l.price * l.qty, 0); return [`${p.name}`, v, fmt(v)] as [string, number, string]; })} /></div>
              <div className={cardCls}><h2 className="mb-4 text-xl font-extrabold">Orders by status</h2>
                <Bars rows={["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map(s => [s, orders.filter(o => o.status === s).length, String(orders.filter(o => o.status === s).length)] as [string, number, string])} /></div>
              <div className={cardCls}><h2 className="mb-4 text-xl font-extrabold">Funnel (local events)</h2>
                <Bars rows={[["Views", "view"], ["Add to bag", "add-to-bag"], ["Orders", "order"]].map(([label, type]) => {
                  const v = type === "order" ? orders.filter(o => !o.sample).length : admin.events.filter(e => e.type === type).length;
                  return [label, v, String(v)] as [string, number, string];
                })} /></div>
              <div className={cardCls}>
                <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-extrabold">Low-stock alerts</h2>
                  <button className="font-semibold underline" onClick={() => setSection("Variants & Inventory")}>Open inventory</button></div>
                {lowStock.length === 0 ? <p className="text-neutral-600">All sizes healthy.</p> : <ul className="grid gap-2">
                  {lowStock.map(({ p, s }) => <li key={s.sku} className="flex justify-between rounded-2xl px-4 py-3" style={{ background: p.soft }}>
                    <span className="font-semibold">{p.name} · {s.label}</span>
                    <span className={s.stock <= 0 ? "font-black text-red-700" : "font-bold text-amber-800"}>{s.stock <= 0 ? "Sold out" : `${s.stock} left`}</span></li>)}
                </ul>}
              </div>
            </div>
            <div className={cardCls}><h2 className="mb-3 text-xl font-extrabold">Recent orders</h2>
              <ul className="grid gap-2">{orders.slice(0, 5).map(o => (
                <li key={o.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-black/[.04] px-4 py-3">
                  <span className="font-bold">{o.id} {o.sample && <span className="mono rounded-full bg-amber-200 px-2 py-0.5">sample</span>}</span>
                  <span>{o.name}</span><span className="font-semibold">{fmt(o.total)}</span><span>{o.status}</span></li>))}
              </ul></div>
          </div>
        )}

        {section === "Products" && (
          <div className="mt-7 grid gap-5">
            {allProducts.map(p => { const e = admin.productEdits[p.slug] ?? {}; const base = PRODUCTS.find(x => x.slug === p.slug)!; return (
              <article key={p.slug} className={cardCls} style={{ background: p.soft }}>
                <div className="flex flex-wrap items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(img(p.slug, "hero"))} alt="" className="h-20 w-16 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1"><h2 className="text-2xl font-extrabold">{p.name}</h2>
                    <p className="mono opacity-60">Nº{p.num} · {p.category} · {p.sizes.map(s => `${s.label} ${fmt(s.price)}`).join(" · ")}</p></div>
                  <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={!!e.hidden} className="h-5 w-5"
                    onChange={ev => { editProduct(p.slug, { hidden: ev.target.checked }, `${p.name} ${ev.target.checked ? "hidden" : "shown"}`); showToast(ev.target.checked ? `${p.name} hidden from store.` : `${p.name} visible again.`); }} /> Hidden</label>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <Field label="Name"><input className={inputCls} defaultValue={p.name} key={p.name}
                    onBlur={ev => ev.target.value.trim() && editProduct(p.slug, { name: ev.target.value.trim() }, `Renamed ${base.name} → ${ev.target.value.trim()}`)} /></Field>
                  <Field label="Tagline"><input className={inputCls} defaultValue={p.tagline} key={p.tagline}
                    onBlur={ev => editProduct(p.slug, { tagline: ev.target.value }, `${p.name} tagline edited`)} /></Field>
                  <Field label="Price multiplier (1 = list price)"><input className={inputCls} type="number" step="0.05" min="0.1" max="3" defaultValue={e.priceMul ?? 1} key={e.priceMul ?? 1}
                    onBlur={ev => { const v = Math.min(3, Math.max(0.1, Number(ev.target.value) || 1)); editProduct(p.slug, { priceMul: v }, `${p.name} prices ×${v}`); showToast(`${p.name} prices updated on storefront.`); }} /></Field>
                  <Field label="Display order (0–5)"><input className={inputCls} type="number" min="0" max="9" defaultValue={e.order ?? PRODUCTS.indexOf(base)} key={e.order ?? "d"}
                    onBlur={ev => editProduct(p.slug, { order: Number(ev.target.value) || 0 }, `${p.name} order → ${ev.target.value}`)} /></Field>
                </div>
                <Field label="Description"><textarea className="w-full rounded-xl border border-black/15 bg-white p-3" rows={2} defaultValue={p.description} key={p.description}
                  onBlur={ev => editProduct(p.slug, { description: ev.target.value }, `${p.name} description edited`)} /></Field>
                <p className="mt-2 text-sm text-neutral-600">Existing bag lines keep the price from when they were added.</p>
              </article>); })}
          </div>
        )}

        {section === "Variants & Inventory" && (
          <div className="mt-7 grid gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <button className={btnCls} onClick={() => { setAdmin(a => { const stock = { ...a.stock }; allProducts.forEach(p => p.sizes.forEach(s => { stock[s.sku] = s.stock + 10; })); return { ...a, stock }; }, "Restocked all +10"); showToast("Everything restocked +10."); }}>Restock all +10</button>
              <p className="font-semibold">Inventory value: {fmt(allProducts.reduce((a, p) => a + p.sizes.reduce((x, s) => x + s.price * s.stock, 0), 0))}</p>
            </div>
            {allProducts.map(p => (
              <div key={p.slug} className={cardCls} style={{ background: p.soft }}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-extrabold">{p.name}</h2>
                  <button className={ghostCls} onClick={() => { setAdmin(a => { const stock = { ...a.stock }; p.sizes.forEach(s => { stock[s.sku] = s.stock + 10; }); return { ...a, stock }; }, `${p.name} restocked +10`); }}>Restock colour +10</button>
                </div>
                <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left">
                  <thead><tr className="mono opacity-50"><th className="py-2">Size</th><th>Price</th><th>SKU</th><th>Stock</th><th>Status</th></tr></thead>
                  <tbody>{p.sizes.map(s => (
                    <tr key={s.sku} className="border-t border-black/10">
                      <td className="py-3 font-bold">{s.label}</td><td>{fmt(s.price)}</td>
                      <td><input aria-label={`SKU for ${p.name} ${s.label}`} className="h-10 w-40 rounded-lg border border-black/15 bg-white px-2 font-mono text-sm" defaultValue={s.sku} key={s.sku}
                        onBlur={ev => ev.target.value.trim() && setAdmin(a => ({ ...a, skuEdits: { ...a.skuEdits, [PRODUCTS.find(x => x.slug === p.slug)!.sizes.find(x => x.label === s.label)!.sku]: ev.target.value.trim() } }), `SKU ${s.sku} → ${ev.target.value.trim()}`)} /></td>
                      <td><div className="flex items-center gap-1.5">
                        <button aria-label={`Decrease ${p.name} ${s.label} stock`} className="grid h-11 w-11 place-items-center rounded-full bg-white/80 font-bold"
                          onClick={() => setAdmin(a => ({ ...a, stock: { ...a.stock, [s.sku]: Math.max(0, s.stock - 1) } }), `${p.name} ${s.label} stock ${Math.max(0, s.stock - 1)}`)}>−</button>
                        <input aria-label={`${p.name} ${s.label} stock`} type="number" min="0" className="h-11 w-20 rounded-lg border border-black/15 bg-white px-2 text-center font-bold" value={s.stock}
                          onChange={ev => setAdmin(a => ({ ...a, stock: { ...a.stock, [s.sku]: Math.max(0, Number(ev.target.value) || 0) } }))} />
                        <button aria-label={`Increase ${p.name} ${s.label} stock`} className="grid h-11 w-11 place-items-center rounded-full bg-white/80 font-bold"
                          onClick={() => setAdmin(a => ({ ...a, stock: { ...a.stock, [s.sku]: s.stock + 1 } }), `${p.name} ${s.label} stock ${s.stock + 1}`)}>+</button>
                      </div></td>
                      <td className={s.stock <= 0 ? "font-black text-red-700" : s.stock <= admin.settings.lowStock ? "font-bold text-amber-800" : "font-semibold text-green-800"}>
                        {s.stock <= 0 ? "Sold out" : s.stock <= admin.settings.lowStock ? "Low" : "In stock"}</td>
                    </tr>))}
                  </tbody></table></div>
              </div>
            ))}
          </div>
        )}

        {section === "Media" && (
          <div className="mt-7 grid gap-5">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Upload replacement image"
              onChange={e => { const f = e.target.files?.[0]; const key = mediaTarget.current; if (!f || !key) return;
                if (f.size > 900_000) { showToast("Image too large for browser storage (max 900KB)."); return; }
                const r = new FileReader(); r.onload = () => { setAdmin(a => ({ ...a, media: { ...a.media, [key]: { ...a.media[key], url: String(r.result) } } }), `Media ${key} replaced by upload`); showToast("Image replaced — gallery updated."); };
                r.readAsDataURL(f); e.target.value = ""; }} />
            {allProducts.map(p => (
              <div key={p.slug} className={cardCls} style={{ background: p.soft }}>
                <h2 className="text-2xl font-extrabold">{p.name}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {(["hero", "texture", "flat"] as const).map(kind => { const key = `${p.slug}-${kind}`; const m = admin.media[key]; return (
                    <div key={kind} className="rounded-3xl bg-white/60 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src(m?.url || img(p.slug, kind))} alt={m?.alt || `${p.name} ${kind}`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                      <p className="mono mt-3">{kind}{m?.url ? " · overridden" : ""}</p>
                      <Field label="Alt text"><input className={inputCls} defaultValue={m?.alt ?? ""} placeholder={`${p.name} ${kind} photo`} key={m?.alt ?? ""}
                        onBlur={ev => setAdmin(a => ({ ...a, media: { ...a.media, [key]: { ...a.media[key], alt: ev.target.value } } }), `Alt text ${key} edited`)} /></Field>
                      <Field label="Replace by URL"><input className={inputCls} placeholder="https://…" id={`url-${key}`} /></Field>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button className={ghostCls} onClick={() => { const el = document.getElementById(`url-${key}`) as HTMLInputElement; if (!el.value.startsWith("http")) return showToast("Paste an https image URL first.");
                          setAdmin(a => ({ ...a, media: { ...a.media, [key]: { ...a.media[key], url: el.value } } }), `Media ${key} replaced by URL`); showToast("Image replaced."); }}>Use URL</button>
                        <button className={ghostCls} onClick={() => { mediaTarget.current = key; fileRef.current?.click(); }}>Upload</button>
                        {m?.url && <button className={ghostCls} onClick={() => setAdmin(a => ({ ...a, media: { ...a.media, [key]: { alt: a.media[key]?.alt } } }), `Media ${key} restored`)}>Restore</button>}
                      </div>
                    </div>); })}
                </div>
              </div>
            ))}
            <p className="text-sm text-neutral-600">Uploaded images live in this browser's storage only — they are not hosted.</p>
          </div>
        )}

        {section === "Orders" && (
          <div className="mt-7 grid gap-4">
            <div className="flex flex-wrap gap-3">
              <input aria-label="Search orders" value={orderQuery} onChange={e => setOrderQuery(e.target.value)} placeholder="Search order, name, email…"
                className="h-12 min-w-0 flex-1 rounded-full border border-black/15 bg-white px-5" />
              <select aria-label="Filter by status" value={orderStatus} onChange={e => setOrderStatus(e.target.value)} className="h-12 rounded-full border border-black/15 bg-white px-4">
                {["All", "Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}
              </select>
              <button className={btnCls} onClick={exportCsv}>Export CSV</button>
            </div>
            {orders.filter(o => (orderStatus === "All" || o.status === orderStatus) &&
              JSON.stringify(o).toLowerCase().includes(orderQuery.toLowerCase())).map(o => (
              <article key={o.id} className={cardCls}>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-lg font-extrabold">{o.id}</p>
                  {o.sample && <span className="mono rounded-full bg-amber-200 px-2.5 py-1">Sample</span>}
                  <span className="text-neutral-600">{new Date(o.date).toLocaleDateString()} · {o.name} · {o.city}</span>
                  <span className="ml-auto font-black">{fmt(o.total)}</span>
                  <select aria-label={`Status for ${o.id}`} value={o.status} className="h-11 rounded-full border border-black/15 bg-white px-3 font-semibold"
                    onChange={e => { setAdmin(a => ({ ...a, orders: a.orders.map(x => x.id === o.id ? { ...x, status: e.target.value } : x) }), `Order ${o.id} → ${e.target.value}`); showToast(`${o.id} is now ${e.target.value}.`); }}>
                    {["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button className={ghostCls} aria-expanded={openOrder === o.id} onClick={() => setOpenOrder(openOrder === o.id ? null : o.id)}>{openOrder === o.id ? "Hide" : "Details"}</button>
                  {o.sample && <button className={ghostCls} onClick={() => setAdmin(a => ({ ...a, orders: a.orders.filter(x => x.id !== o.id) }), `Sample order ${o.id} deleted`)}>Delete sample</button>}
                </div>
                {openOrder === o.id && (
                  <div className="mt-4 grid gap-2 border-t border-black/10 pt-4">
                    <p>{o.email} · {o.address}, {o.city}</p>
                    {o.lines.map((l, i) => <p key={i} className="flex justify-between"><span>{l.name} · {l.size} · {l.sku} × {l.qty}</span><span className="font-semibold">{fmt(l.price * l.qty)}</span></p>)}
                    <p className="flex justify-between"><span>Subtotal</span><span>{fmt(o.subtotal)}</span></p>
                    {o.discount > 0 && <p className="flex justify-between text-green-800"><span>Promo {o.promo}</span><span>−{fmt(o.discount)}</span></p>}
                    <p className="flex justify-between"><span>Shipping</span><span>{o.shipping === 0 ? "Free" : fmt(o.shipping)}</span></p>
                    {o.tax > 0 && <p className="flex justify-between"><span>Tax</span><span>{fmt(o.tax)}</span></p>}
                    <p className="flex justify-between text-lg font-black"><span>Total</span><span>{fmt(o.total)}</span></p>
                  </div>
                )}
              </article>
            ))}
            {orders.length === 0 && <p className="py-10 text-center font-bold">No orders yet. Place a demo order from the store.</p>}
          </div>
        )}

        {section === "Customers" && (
          <div className="mt-7 grid gap-4">
            <input aria-label="Search customers" value={custQuery} onChange={e => setCustQuery(e.target.value)} placeholder="Search name or email…"
              className="h-12 rounded-full border border-black/15 bg-white px-5" />
            {customers.filter(c => JSON.stringify(c).toLowerCase().includes(custQuery.toLowerCase())).map(c => (
              <article key={c.email} className={`${cardCls} flex flex-wrap items-center gap-3`}>
                <div className="min-w-0 flex-1"><p className="text-lg font-extrabold">{c.name}</p><p className="text-neutral-600">{c.email}</p></div>
                <p><strong>{c.orders}</strong> orders</p><p>Spent <strong>{fmt(c.spent)}</strong></p>
                <p className="text-neutral-600">Last {new Date(c.last).toLocaleDateString()}</p>
              </article>
            ))}
            {customers.length === 0 && <p className="py-10 text-center font-bold">No customers yet — they appear from orders.</p>}
          </div>
        )}

        {section === "Promotions" && <Promos admin={admin} setAdmin={setAdmin} showToast={showToast} />}

        {section === "Content" && (
          <div className={`${cardCls} mt-7 grid gap-4 md:grid-cols-2`}>
            {(Object.keys(admin.content) as (keyof typeof admin.content)[]).map(key => (
              <Field key={key} label={`${key} (${admin.content[key].length} chars)`}>
                <textarea className="w-full rounded-xl border border-black/15 bg-white p-3" rows={2} defaultValue={admin.content[key]} key={admin.content[key]}
                  onBlur={e => { if (!e.target.value.trim()) return showToast("Content can't be empty.");
                    setAdmin(a => ({ ...a, content: { ...a.content, [key]: e.target.value } }), `Content ${key} edited`); showToast("Content updated on storefront."); }} />
              </Field>
            ))}
          </div>
        )}

        {section === "Settings" && (
          <div className={`${cardCls} mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3`}>
            <Field label="Store name"><input className={inputCls} defaultValue={admin.settings.storeName} key={admin.settings.storeName}
              onBlur={e => e.target.value.trim() && setAdmin(a => ({ ...a, settings: { ...a.settings, storeName: e.target.value.trim() } }), "Store name edited")} /></Field>
            {([["eurRate", "EUR rate ($1 = €)"], ["bdtRate", "BDT rate ($1 = ৳)"], ["shipFee", "Shipping fee ($)"], ["freeShip", "Free shipping over ($)"], ["taxPct", "Tax % (0 = off)"], ["lowStock", "Low-stock threshold"]] as const).map(([key, label]) => (
              <Field key={key} label={label}><input className={inputCls} type="number" step="any" min="0" defaultValue={admin.settings[key]} key={admin.settings[key]}
                onBlur={e => { const v = Number(e.target.value); if (!(v >= 0)) return showToast("Enter a number 0 or higher.");
                  setAdmin(a => ({ ...a, settings: { ...a.settings, [key]: v } }), `Setting ${key} → ${v}`); showToast("Setting saved."); }} /></Field>
            ))}
            <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5" checked={admin.settings.demoBanner}
              onChange={e => setAdmin(a => ({ ...a, settings: { ...a.settings, demoBanner: e.target.checked } }), `Demo banner ${e.target.checked ? "on" : "off"}`)} /> Demo banner on storefront</label>
          </div>
        )}

        {section === "Analytics & Activity" && (
          <div className="mt-7 grid gap-5 xl:grid-cols-2">
            <div className={cardCls}>
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">Storefront events</h2>
                <button className={ghostCls} onClick={() => setAdmin(a => ({ ...a, events: [] }), "Event log cleared")}>Clear</button></div>
              <Bars rows={["view", "colour-switch", "add-to-bag", "wishlist", "order"].map(t => [t, admin.events.filter(e => e.type === t).length, String(admin.events.filter(e => e.type === t).length)] as [string, number, string])} />
              <ul className="mt-5 grid max-h-80 gap-1.5 overflow-y-auto text-sm">
                {admin.events.slice(0, 40).map((e, i) => <li key={i} className="flex justify-between gap-3 rounded-xl bg-black/[.04] px-3 py-2">
                  <span className="font-semibold">{e.type}</span><span className="min-w-0 flex-1 truncate">{e.detail}</span>
                  <span className="text-neutral-500">{new Date(e.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></li>)}
                {admin.events.length === 0 && <li className="text-neutral-600">No events yet — browse the store, then come back.</li>}
              </ul>
            </div>
            <div className={cardCls}>
              <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">Admin audit log</h2>
                <button className={ghostCls} onClick={() => setAdmin(a => ({ ...a, audit: [] }))}>Clear</button></div>
              <ul className="grid max-h-[32rem] gap-1.5 overflow-y-auto text-sm">
                {admin.audit.map((e, i) => <li key={i} className="flex justify-between gap-3 rounded-xl bg-black/[.04] px-3 py-2">
                  <span className="min-w-0 flex-1">{e.action}</span>
                  <span className="text-neutral-500">{new Date(e.t).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span></li>)}
                {admin.audit.length === 0 && <li className="text-neutral-600">No admin changes yet.</li>}
              </ul>
            </div>
          </div>
        )}

        {section === "Backup" && (
          <div className={`${cardCls} mt-7 grid max-w-2xl gap-4`}>
            <p className="text-neutral-700">Everything admin lives in this browser (~{Math.round(JSON.stringify(admin).length / 1024)}KB). Export before switching devices.</p>
            <div className="flex flex-wrap gap-3">
              <button className={btnCls} onClick={() => { download("brume-admin-backup.json", JSON.stringify(admin, null, 2)); showToast("Backup downloaded."); }}>Export JSON</button>
              <button className={ghostCls} onClick={() => importRef.current?.click()}>Import JSON</button>
              <input ref={importRef} type="file" accept="application/json" className="hidden" aria-label="Import admin backup JSON"
                onChange={async e => { const f = e.target.files?.[0]; if (!f) return;
                  try { const data = JSON.parse(await f.text());
                    if (!data || typeof data !== "object" || !("promos" in data) || !("settings" in data)) throw new Error("shape");
                    setConfirm(JSON.stringify(data));
                  } catch { showToast("That file isn't a Brume admin backup."); }
                  e.target.value = ""; }} />
              <button className="min-h-11 rounded-full bg-red-700 px-4 font-semibold text-white" onClick={() => setConfirm("RESET")}>Reset to defaults</button>
            </div>
            {confirm && (
              <div className="rounded-3xl bg-red-50 p-5" role="alertdialog" aria-label="Confirm">
                <p className="font-extrabold">{confirm === "RESET" ? "Reset all admin data to defaults?" : "Import this backup and replace current admin data?"}</p>
                <p className="mt-1 text-sm text-neutral-700">Orders, edits, promos and settings in this browser will be replaced.</p>
                <div className="mt-4 flex gap-2">
                  <button className="min-h-11 rounded-full bg-red-700 px-5 font-bold text-white" onClick={() => {
                    if (confirm === "RESET") { localStorage.removeItem("brume-admin-v1"); location.reload(); }
                    else { const data = JSON.parse(confirm); setAdmin(() => data, "Admin backup imported"); setConfirm(null); showToast("Backup imported."); }
                  }}>Yes, do it</button>
                  <button className={ghostCls} onClick={() => setConfirm(null)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Promos({ admin, setAdmin, showToast }: { admin: AdminData; setAdmin: (fn: (a: AdminData) => AdminData, audit?: string) => void; showToast: (m: string) => void }) {
  const [form, setForm] = useState<Promo>({ code: "", pct: 10, active: true, expiry: "2027-12-31", minSpend: 0, uses: 0 });
  const [err, setErr] = useState("");
  const add = () => {
    const code = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9-]{3,20}$/.test(code)) return setErr("Code: 3–20 letters, numbers or dashes.");
    if (admin.promos.some(p => p.code === code)) return setErr("That code already exists.");
    if (!(form.pct > 0 && form.pct <= 90)) return setErr("Percent must be 1–90.");
    setAdmin(a => ({ ...a, promos: [...a.promos, { ...form, code }] }), `Promo ${code} created`);
    setForm({ ...form, code: "" }); setErr(""); showToast(`Promo ${code} is live at checkout.`);
  };
  return (
    <div className="mt-7 grid gap-5">
      <div className={cardCls}>
        <h2 className="text-xl font-extrabold">New promo</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Field label="Code"><input className={inputCls} value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="GLOW15" /></Field>
          <Field label="% off"><input className={inputCls} type="number" min="1" max="90" value={form.pct} onChange={e => setForm({ ...form, pct: Number(e.target.value) })} /></Field>
          <Field label="Min spend ($)"><input className={inputCls} type="number" min="0" value={form.minSpend} onChange={e => setForm({ ...form, minSpend: Number(e.target.value) })} /></Field>
          <Field label="Expiry"><input className={inputCls} type="date" value={form.expiry} onChange={e => setForm({ ...form, expiry: e.target.value })} /></Field>
          <div className="flex items-end"><button className={`${btnCls} w-full`} onClick={add}>Create promo</button></div>
        </div>
        {err && <p role="alert" className="mt-3 font-semibold text-red-700">{err}</p>}
      </div>
      {admin.promos.map(p => (
        <article key={p.code} className={`${cardCls} flex flex-wrap items-center gap-3`}>
          <p className="text-2xl font-black">{p.code}</p>
          <p className="font-semibold">{p.pct}% off{p.minSpend > 0 ? ` over $${p.minSpend}` : ""} · expires {p.expiry} · used {p.uses}×</p>
          <label className="ml-auto flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5" checked={p.active}
            onChange={e => setAdmin(a => ({ ...a, promos: a.promos.map(x => x.code === p.code ? { ...x, active: e.target.checked } : x) }), `Promo ${p.code} ${e.target.checked ? "activated" : "deactivated"}`)} /> Active</label>
          <button className={ghostCls} onClick={() => setAdmin(a => ({ ...a, promos: a.promos.filter(x => x.code !== p.code) }), `Promo ${p.code} deleted`)}>Delete</button>
        </article>
      ))}
    </div>
  );
}
