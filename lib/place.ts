export const PLACE = {
  phone: "097 315 40 65",
  tel: "tel:+380973154065",
  address: "вул. Курсова, 38А",
  instagram: "https://www.instagram.com/chilli_bili",
  opens: "11:00",
  closes: "20:30",
};

/** Поки true, сайт чесно каже, що замовлення ще не надходять у піцерію. */
export const DEMO = true;

// Europe/Kiev, а не Europe/Kyiv: стара назва працює і в старих браузерах.
const kyiv = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Kiev",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function kyivParts(date: Date) {
  const parts = Object.fromEntries(kyiv.formatToParts(date).map((p) => [p.type, p.value]));
  return { weekday: parts.weekday, time: `${parts.hour}:${parts.minute}` };
}

export const isMonday = (date: Date) => kyivParts(date).weekday === "Mon";

export function isOpen(date: Date) {
  const { time } = kyivParts(date);
  return time >= PLACE.opens && time < PLACE.closes;
}
