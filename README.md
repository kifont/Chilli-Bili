# Chilli bili

Pizza ordering website for the Chilli bili pizzeria (38A Kursova St, Bila Tserkva, Ukraine).
This is a demo for now: the menu, cart and checkout work, but orders are not sent anywhere yet and online payment is simulated.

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
| `npm test` | unit tests for prices, discount, delivery and phone numbers |
| `npm run test:e2e` | goes through whole orders in a real browser (needs Google Chrome) |
| `npm run lint` | code checks |
| `npm run typecheck` | type checks |

GitHub Actions runs the same checks on every push and pull request: `.github/workflows/ci.yml`.

## Where to change things

| What | File |
|---|---|
| Dishes, toppings, builder base, prices, photos, sold-out flag (`soldOut`) | `lib/menu.ts` |
| Delivery cost and Monday discount | `lib/pricing.ts` |
| Phone, address, opening hours | `lib/place.ts` |
| Images | `public/menu/` |

## Secrets

Copy `.env.example` to `.env.local` and put the values there. `.env.local` is not committed to git.

Roadmap and decisions (in Russian): [docs/PLAN.md](docs/PLAN.md).
