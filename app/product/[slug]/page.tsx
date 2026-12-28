import { PRODUCTS } from "@/lib/data";
import ProductClient from "./ProductClient";
export function generateStaticParams() { return PRODUCTS.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PRODUCTS.find(x => x.slug === slug);
  return p ? { title: `${p.name} — brume°`, description: p.description } : { title: "brume°" };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductClient slug={slug} />;
}
