import Image from "next/image";
import { PLACE } from "@/lib/place";
import { ModeToggle } from "./ModeToggle";

export function Hero() {
  return (
    <section className="grid items-center gap-10 pt-4 pb-16 md:pt-6 md:pb-20 lg:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col gap-7">
        <h1 className="display text-[clamp(4.25rem,13vw,11.25rem)] leading-[0.88]">
          Чілова
          <br />
          піца
        </h1>
        <p className="max-w-[30em] pt-2 text-xl font-medium text-pretty">
          Замов і лежи далі. Привеземо по Білій Церкві або забирай сам: {PLACE.address}.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <a href="#menu" className="press inline-flex min-h-16 items-center rounded-full bg-ink px-9 text-xl font-semibold text-white">
            Обрати піцу
          </a>
          <ModeToggle />
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-[600px] lg:-mr-10">
        <Image src="/menu/pepperoni.svg" alt="Піца пепероні, вигляд зверху" width={800} height={800} preload className="spin-slow w-full" />
        <div className="absolute bottom-[4%] left-0 grid size-32 -rotate-12 place-content-center rounded-full border-4 border-ink bg-sun text-center leading-tight sm:size-40">
          <span className="display text-4xl sm:text-[44px]">−10%</span>
          <span className="text-[15px] font-semibold sm:text-[17px]">щопонеділка</span>
        </div>
      </div>
    </section>
  );
}
