import { Builder } from "@/components/Builder";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Menu } from "@/components/Menu";

export default function Home() {
  return (
    <>
      <div className="relative overflow-x-clip">
        <div className="food-pattern absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <Header />
          <Hero />
        </div>
      </div>
      <Menu />
      <Builder />
      <Footer />
    </>
  );
}
