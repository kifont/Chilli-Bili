import type { Metadata, Viewport } from "next";
import { Roboto_Slab, Rubik } from "next/font/google";
import { CartShell } from "@/components/CartShell";
import { PAGES_PATH } from "@/lib/pages";
import "./globals.css";

const robotoSlab = Roboto_Slab({ variable: "--font-roboto-slab", subsets: ["latin", "cyrillic"], weight: "900" });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Chilli bili: піца, бургери й шаурма в Білій Церкві",
  description: "Замов піцу з доставкою по Білій Церкві або забери сам на Курсовій, 38А. Щодня з 11:00 до 20:30.",
  // Демо на GitHub Pages не має траплятися в пошуку замість справжнього сайту.
  ...(PAGES_PATH && { robots: { index: false } }),
};

export const viewport: Viewport = { themeColor: "#f08a2c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={`${robotoSlab.variable} ${rubik.variable} antialiased`}>
      <body className="font-sans">
        {children}
        <CartShell />
      </body>
    </html>
  );
}
