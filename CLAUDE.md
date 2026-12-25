@AGENTS.md

# Chilli bili

- Сначала прочитай `docs/PLAN.md`: там статус, решения и следующая часть. В конце части обнови его.
- С пользователем общайся по-русски. Тексты сайта на украинском, на «ти».
- Цены в `lib/menu.ts` демонстрационные, не выдавай их за настоящие.
- Все суммы считает `quote()` в `lib/pricing.ts`. Меняешь правила, меняй и тесты.
- Анимации: только transform и opacity, ease-out, до 300 мс (шторка до 450), с учётом `prefers-reduced-motion`.
- Перед коммитом: `npm run lint && npm run typecheck && npm test && npm run test:e2e`.
- Секреты только в `.env.local`.
