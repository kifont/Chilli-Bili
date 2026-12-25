# Chilli bili

Pizza ordering website for the Chilli bili pizzeria (38A Kursova St, Bila Tserkva, Ukraine).

**Live demo: https://kifont.github.io/Chilli-Bili/** (orders placed there are not sent to anyone)

The menu, cart and checkout work, and orders go to a Telegram chat once the bot keys are set. Without the keys the site is an honest demo that sends nothing. Prices come from the pizzeria's Instagram menu (December 2026). Online payment is simulated.

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | runs the site locally |
| `npm run build` | production build |
| `npm run build:pages` | static demo for GitHub Pages, goes to `out/` |
| `npm test` | unit tests for prices, order checks and the Telegram message |
| `npm run test:e2e` | goes through whole orders in a real browser with a fake Telegram (needs Google Chrome, ports 3100–3102 free) |
| `npm run lint` | code checks |
| `npm run typecheck` | type checks |

GitHub Actions runs the same checks on every push and pull request: `.github/workflows/ci.yml`.

## Where to change things

| What | File |
|---|---|
| Dishes, toppings, builder base, prices, photos, sold-out flag (`soldOut`) | `lib/menu.ts` |
| Delivery cost and Monday discount | `lib/pricing.ts` |
| Phone, address, opening hours | `lib/place.ts` |
| Text of the Telegram message | `lib/message.ts` |
| Order size and spam limits | `lib/order.ts`, `lib/desk.ts` |
| Dish photos (cut out of Instagram stories, to be replaced) | `public/menu/photos/` |
| Illustrations | `public/menu/` |

## Orders in Telegram

1. In Telegram open [@BotFather](https://t.me/BotFather), send `/newbot` and pick a name. It replies with a token.
2. Create a group for orders and add the bot to it.
3. Copy `.env.example` to `.env.local` and put the token into `TELEGRAM_BOT_TOKEN`.
4. Find the group id (a negative number) and put it into `TELEGRAM_CHAT_ID`:

   ```bash
   node --env-file=.env.local -e 'fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getUpdates`).then(r=>r.json()).then(d=>console.log(d.result?.map(u=>(u.message??u.my_chat_member)?.chat)??d))'
   ```

   If the list is empty, send `/start` in the group and run it again.
5. Restart the server. The demo note disappears from the checkout page.

From then on every order is real, including the ones placed on `localhost`. Tests never use these keys.
Repeat protection and spam limits live in the memory of one process, so run the site as a single `next start`, not on serverless functions, until there is a database.

## Live demo on GitHub Pages

Every push to `main` publishes the demo: `.github/workflows/pages.yml`.
GitHub Pages serves only files, so there is no server and no `/api/order`: the demo never sends orders to Telegram, even if the keys are set. Real orders need a host that runs `next start`.
The site path (`/Chilli-Bili`) is set in the `build:pages` script. Change it there if the repository is renamed.

## Secrets

Copy `.env.example` to `.env.local` and put the values there. `.env.local` is not committed to git.

Roadmap and decisions (in Russian): [docs/PLAN.md](docs/PLAN.md).
