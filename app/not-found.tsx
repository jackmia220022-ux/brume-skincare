import Link from "next/link";
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="mono">404 — Wrong colour world</p>
      <h1 className="giant mt-4 text-6xl sm:text-8xl">Lost in<br />the mist.</h1>
      <p className="mt-5 max-w-md text-neutral-700">This page evaporated. The six products, however, are exactly where you left them.</p>
      <Link href="/shop/" className="mt-8 rounded-full bg-neutral-900 px-7 py-3.5 font-semibold text-[#f7f1e8]">Back to the shelf</Link>
    </main>
  );
}
