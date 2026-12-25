import Link from "next/link";
import { PLACE } from "@/lib/place";
import { HeaderCart } from "./CartButtons";
import { OpenStatus } from "./OpenStatus";

export function Header() {
  return (
    <header className="flex items-center justify-between gap-x-8 gap-y-2 py-5">
      <Link href="/" className="display text-[26px] leading-[0.95] tracking-wide">
        CHILLI
        <br />
        BILI
      </Link>
      <nav className="hidden items-center gap-8 font-semibold md:flex">
        <a href="#menu" className="py-2.5 hover:underline">Меню</a>
        <a href="#build" className="py-2.5 hover:underline">Конструктор</a>
        <a href="#contacts" className="py-2.5 hover:underline">Контакти</a>
        <a href={PLACE.tel} className="py-2.5 hover:underline">{PLACE.phone}</a>
        <OpenStatus />
      </nav>
      <HeaderCart />
    </header>
  );
}
