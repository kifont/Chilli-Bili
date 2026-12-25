import { PLACE } from "@/lib/place";

export function Footer() {
  return (
    <footer id="contacts" className="relative">
      <div className="food-pattern absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-5 pt-14 pb-32 sm:px-8 md:grid-cols-3">
        <div>
          <p className="display text-[27px]">{PLACE.address}</p>
          <p>Біла Церква. Доставка й самовивіз</p>
        </div>
        <div>
          <p className="display text-[27px]">
            {PLACE.opens}–{PLACE.closes}
          </p>
          <p>Приймаємо замовлення щодня</p>
        </div>
        <div>
          <a href={PLACE.tel} className="display text-[27px]">{PLACE.phone}</a>
          <p>
            <a href={PLACE.instagram} className="underline underline-offset-4">Instagram @chilli_bili</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
