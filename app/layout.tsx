import type { Metadata } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Chrome } from "@/lib/ui";

const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-archivo", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono2", display: "swap" });
const SITE = "https://jackmia220022-ux.github.io/brume-skincare";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "brume° — Six products. Six colours.",
  description: "Brume skincare: every product floods the whole store with its colour. Jasmine, Dew, Cloud, Rose, Night, Milk — made by hand in Grasse, in batches of 400.",
  alternates: { canonical: `${SITE}/` },
  openGraph: {
    title: "brume° — every product, its own colour world",
    description: "Six products. Six colours. Nothing else. Hand cream, serum, cloud cream, rose mist, night oil and milk cleanser from Grasse.",
    url: `${SITE}/`, siteName: "brume°", type: "website",
    images: [{ url: `${SITE}/img/jasmine-hero.jpg`, width: 800, height: 1000, alt: "Brume Jasmine Hand Cream tube on a peach background with jasmine flowers" }],
  },
  twitter: { card: "summary_large_image", title: "brume° — Six products. Six colours.", description: "Every product floods the whole store with its colour.", images: [`${SITE}/img/jasmine-hero.jpg`] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`}>
      <body>
        <StoreProvider>
          <Chrome>{children}</Chrome>
        </StoreProvider>
      </body>
    </html>
  );
}
