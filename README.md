# Recipes PWA (TheMealDB)

A **Progressive Web App** for browsing recipes from **TheMealDB** with:

- **React + Vite + TypeScript**
- **Tailwind CSS + shadcn/ui-style components**
- **Node.js/Express proxy server** (hides TheMealDB API key)
- **TanStack Query** for data fetching/caching
- **IndexedDB** favorites that work fully offline
- **PWA**: service worker, manifest, installable, offline fallback

---

## Features

- **Browse & search**
  - Search meals by name
  - Browse by category
  - View meal details (ingredients, instructions, tags, YouTube link)

- **Favorites with offline support**
  - Add/remove favorites from cards or detail view
  - Favorites stored in **IndexedDB**
  - Favorites list is fully available **offline**

- **PWA**
  - `manifest.webmanifest` with icons, theme color
  - Manual **service worker**:
    - Precaches app shell + static assets
    - **Network-first** for `/api/*` with cache fallback
    - **Stale-While-Revalidate** for images and categories
    - Offline fallback for navigations (`offline.html`)
  - Installable on desktop/mobile

- **UX & accessibility**
  - Mobile-first responsive layout
  - Skeleton loaders for cards and detail page
  - Toast notifications (via **sonner**)
  - Error boundaries & empty states
  - Semantic landmarks, skip link, proper labels, `aria-pressed` on favorite buttons, alt text for images

---

## Tech stack

- **Client**
  - React 18 + TypeScript
  - Vite
  - React Router
  - TanStack Query
  - Tailwind CSS
  - shadcn-style UI components
  - sonner (toasts)

- **Server**
  - Node.js + Express
  - TypeScript
  - CORS, helmet, compression
  - In-memory TTL caching for categories

---

## Setup

### 1. Clone and structure

```bash
git clone <your-repo-url> recipe-app
cd recipe-app
```

### 2. Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Server defaults:

- **PORT**: `5174`
- **Base URL**: `http://localhost:5174`

Available routes (all proxied to TheMealDB):

- `GET /api/search?q={query}` → `search.php?s=...`
- `GET /api/meal/:id` → `lookup.php?i=...`
- `GET /api/categories` → `categories.php` (with in-memory TTL cache)
- `GET /api/filter?c={category}` → `filter.php?c=...`
- `GET /api/random` → `random.php` (optional helper)

### 3. Client

```bash
cd ../client
npm install
npm run dev
```

Client defaults:

- **Vite dev server**: `http://localhost:5173`
- Dev server **proxies** `/api/*` → `http://localhost:5174`

So **all client calls are to `/api/*`**, never directly to TheMealDB.

---

## Environment variables

In `server/.env`:

```env
MEALDB_API_BASE=https://www.themealdb.com/api/json/v1
MEALDB_API_KEY=1
PORT=5174
NODE_ENV=development
```

- **Never commit real keys** – `.env.example` uses the public dev key `1`.
- API key is **only used server-side**.

---

## shadcn/ui setup notes

This project includes **pre-built shadcn-style components** in `client/src/components/ui/*` so it works out of the box.

If you want to fully integrate the official shadcn/ui generator:

1. From `client/`:

   ```bash
   npx shadcn-ui@latest init
   ```

2. Configure it for **Vite + React + TypeScript** when prompted.
3. Either:
   - Migrate existing components under `src/components/ui/*` to official shadcn-generated versions  
   - Or keep these as-is; they already match shadcn’s patterns (Button, Card, Badge, Dialog, Skeleton, Input).

Tailwind is already configured with `class-variance-authority`, `tailwind-merge`, and the standard `cn` utility.

---

## PWA details

### Service worker

File: `client/src/sw.js`

- **Precache**:
  - App shell (`/`, `/index.html`)
  - `offline.html`
  - `manifest.webmanifest`
- **Runtime caching**:
  - **API** (`/api/*`):
    - Strategy: **Network-First with cache fallback**
    - Good for keeping data fresh while still working offline once cached
  - **Images & categories**:
    - Strategy: **Stale-While-Revalidate**
    - Serve cached images/categories immediately, update cache in background

- **Offline fallback**:
  - For navigation requests (`request.mode === 'navigate'`):
    - Try network
    - If failed, serve cached `offline.html`

### Manifest

File: `client/public/manifest.webmanifest`

- Name/short_name: **"Recipes PWA"**
- Display: **standalone**
- Start URL: `/`
- Theme/background color: `#0f172a` / `#020617`
- Icons: simple SVG placeholders in `public/icons/*`  
  (replace with real PNG/ICO assets for production)

### Offline testing

1. Build and preview:

   ```bash
   cd client
   npm run build
   npm run preview
   ```

2. Open `http://localhost:4173` (default Vite preview port).
3. In browser devtools:
   - Application → Service Workers → confirm sw is active.
   - Application → Manifest → verify manifest + icons.
4. Toggle **“Offline”** in Network tab:
   - Navigate the app:
     - **Home / Favorites / Details** should load from cache if previously visited.
     - **Favorites view** always works from IndexedDB.
     - New navigations fallback to `offline.html`.
   - You should see **offline toast** when connection drops.

---

## Caching strategies & how to change them

All logic is in `client/src/sw.js`.

- **API (meal details, search, filter, random)**:
  - Currently: **Network-First with cache fallback**
  - Change to **Stale-While-Revalidate** by:
    - Checking cache first
    - Falling back to network
    - Updating cache on each response

- **Static assets & images**:
  - App shell: **Cache-First** via precache
  - Images/categories: **Stale-While-Revalidate**
    - You can adjust which URLs count as “images” or “static” in the `fetch` handler.

- **TTL**:
  - Server-side categories cache TTL set in `server/src/routes/mealdb.ts`.
  - Change `CATEGORIES_TTL_MS` value to tweak (e.g., 15 min vs 1 hour).

---

## Favorites & offline behavior

- Favorites are stored in **IndexedDB** via `client/src/features/favorites/db.ts`.
- Object store: `favorites`, keyed by `idMeal`.
- APIs:
  - `saveFavorite(meal)`
  - `removeFavorite(id)`
  - `getFavorite(id)`
  - `getAllFavorites()`
- **Offline guarantees**:
  - Opening `/favorites` works without network.
  - Add/remove from favorites on pages where meal data is already available.
  - Data persists across sessions.

---

## Running both server and client concurrently

In two terminals:

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Then open `http://localhost:5173`.

---

## Post-generation checklist

- **Replace icons** in `client/public/icons` with real PNG/SVG icons:
  - At least 192×192 and 512×512.
  - Update `manifest.webmanifest` paths if needed.
- Optionally:
  - Integrate **official shadcn/ui** generator and regenerate UI components.
  - Add more categories/filters (area, tags, etc.).
  - Add tests (unit + integration) for:
    - `favorites/db.ts`
    - `lib/api.ts` hooks
    - Service worker behavior.
- Configure production deployment:
  - **Server**: Render, Railway, Fly.io, or similar.
  - **Client**: Netlify, Vercel, or static hosting.
  - Ensure `/api/*` points to your deployed Express server.

---

## Security notes

- **API key never leaves the server**:
  - Client only calls `/api/*`.
  - Server reads `MEALDB_API_KEY` from environment.
- Helmet + CORS + compression configured on Express.
- Avoid logging sensitive info in production.

