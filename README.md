# Plant Shop (Botanical Editorial)

Production-style monorepo: **Next.js 16** (App Router) + **NestJS 11** + **MongoDB** (Mongoose). UI tokens and references come from your **Stitch** project (`design/stitch/`).

## Prerequisites

- Node 20+
- [pnpm](https://pnpm.io/)
- MongoDB (local or Docker)

## Quick start

1. Start MongoDB (optional Docker):

   ```bash
   docker compose up -d
   ```

2. API env — copy [apps/api/.env.example](apps/api/.env.example) to `apps/api/.env` and adjust secrets for production.

3. Web env — copy [apps/web/.env.example](apps/web/.env.example) to `apps/web/.env.local`.

4. Install and run (two terminals):

   ```bash
   pnpm install
   pnpm --filter api start:dev
   ```

   ```bash
   pnpm --filter web dev
   ```

- Storefront: [http://localhost:3000](http://localhost:3000)  
- API: [http://localhost:4000](http://localhost:4000)  
- Swagger: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## Seed data

On first API boot (empty catalog), the service seeds:

- **Admin:** `admin@plantshop.local` / `Admin123456`
- Categories: Foliage, Succulents, Rare finds
- Demo products (including Fiddle Leaf Fig)

## Auth note (local dev)

The API still sets **httpOnly cookies**, but the browser often **does not attach them** to `localhost:3000 → localhost:4000` requests. Login/register therefore also return **`accessToken` and `refreshToken`** in JSON; the web app stores them in **sessionStorage** and sends `Authorization: Bearer …`. Refresh supports `POST /auth/refresh` with body `{ "refreshToken": "..." }`.

For production, prefer one origin (reverse proxy) or a BFF so cookies stay first-party.

## API examples (`curl`)

Register:

```bash
curl -s -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"buyer@example.com\",\"password\":\"password123\",\"name\":\"Buyer\"}"
```

Response includes `user`, `accessToken`, `refreshToken`.

Me (Bearer):

```bash
curl -s http://localhost:4000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

List products (public):

```bash
curl -s "http://localhost:4000/products?page=1&limit=12&sort=price_asc"
```

Add to cart (auth):

```bash
curl -s -X POST http://localhost:4000/cart/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d "{\"productId\":\"MONGO_PRODUCT_ID\",\"quantity\":1}"
```

Place order:

```bash
curl -s -X POST http://localhost:4000/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d "{\"shippingAddress\":{\"fullName\":\"A B\",\"line1\":\"1 Main\",\"city\":\"Town\",\"postalCode\":\"12345\",\"country\":\"US\"}}"
```

Admin stats:

```bash
curl -s http://localhost:4000/admin/dashboard/stats \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

## Project layout

- [apps/api](apps/api) — NestJS REST API, Swagger, JWT + refresh rotation, RBAC, validation, throttling, helmet, local uploads under `uploads/`.
- [apps/web](apps/web) — Next.js storefront + admin UI, Zustand auth session, Tailwind + Stitch design tokens.
- [design/stitch](design/stitch) — Screenshots + HTML exports + `design-tokens.json` from Stitch. Real photos from the HTML `<img>` tags are in `design/stitch/photos/` (see `manifest.json`). Re-download after HTML changes: `pnpm download-stitch-photos`.

## Build

```bash
pnpm build:api
pnpm build:web
```
