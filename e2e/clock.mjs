// Підключається до сервера через NODE_OPTIONS: для нього теж п'ятниця, 14:00 за Києвом, як і в браузері тестів.
// Інакше щопонеділка сервер додавав би знижку, якої тест не чекає.
const RealDate = Date;
const shift = RealDate.parse("2026-12-25T12:00:00Z") - RealDate.now();

globalThis.Date = class extends RealDate {
  // Next копіює лише власні властивості Date, успадкованих не бачить.
  static parse = RealDate.parse;
  static UTC = RealDate.UTC;
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + shift);
    else super(...args);
  }
  static now() {
    return RealDate.now() + shift;
  }
};
