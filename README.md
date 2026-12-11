# KBU Market

**Buy, bid, and pass it on across campus.**
KBU Market is a second-hand campus marketplace and live auction platform for **Kasem Bundit University** students and professors at the **Romklao** and **Pattanakarn** campuses. Built for the **Life at KBU** hackathon.

- **Live demo:** https://app-production-c2b2c72b.up.railway.app
- **Pitch script:** See [DEMO.md](DEMO.md) for the timed 5-minute walkthrough.

---

## Features

- **Marketplace & Search:** eBay-style browse experience in KBU orange and white, with keyword search, category tabs, campus/sale-type/price (`฿`) filters, watchlist hearts, and Thai baht (`฿`) pricing.
- **Four Campus Sale Formats:**
  - **Flash Auction** (1–5 minutes, starts at ฿1, `+฿5`/`+฿10` quick bids, 10-second anti-snipe extension)
  - **Standard Auction** (custom starting price, minimum step, and Bangkok end time)
  - **Buy It Now** (instant fixed-price purchase)
  - **Pass It On** (free student-to-student giveaway reservation)
- **Live Auction Rooms & Judge Quick-Join:** Real-time bid updates via Server-Sent Events (SSE) with automatic polling fallback, outbid alerts, **Scan to bid** QR codes, and one-tap **Join as guest judge** (creates a verified demo account with 2,000 demo KBU Coins and returns straight to the room).
- **Safe Campus Handover & Trade Chat:** Once an item settles, buyer and seller can choose a **public campus drop-off point**, set a **pickup time** (with quick campus time presets), view each other’s optional **LINE ID**, and coordinate directly in a **private seller–buyer trade chat**.
- **KBU Email & Role Registration:** Students (`@ms.kbu.ac.th`) automatically derive their 12-digit Student ID from their email (`u670000000000@ms.kbu.ac.th` → `670000000000`); Professors (`@kbu.ac.th`) register without a Student ID. Faculty selection is backed by a single Thai/English config in `lib/faculties.ts`, and LINE ID is optional (shown on seller profiles only to signed-in users).
- **Bilingual Thai / English (`ไทย` / `EN`):** Lightweight dictionary-based i18n with a header language switcher (default Thai, saved in cookie + `localStorage`).
- **Profile & Mock KBU Coins Wallet:** Student/professor details, KBU Verified badge, wallet balance (available vs. held in active bids), mock ledger transactions, and **My listings / My bids / My wins** tabs.
- **Community Impact Dashboard:** Tracks items reused, estimated kg of waste diverted, estimated CO₂e avoided, Romklao vs. Pattanakarn totals, and a **10% community fund estimate** from settled auctions (clearly labeled *Demo data*).
- **Admin Moderation (`/admin`):** Server-guarded admin dashboard (restricted to configured admin accounts only; non-admins are redirected and receive `403` from `/api/admin/*`) with marketplace totals, user Verify/Unverify toggles, and End Auction Now / Remove listing controls.
- **Phone Photo Uploads:** Accepts **JPEG, PNG, and WebP** up to 10 MB, resized and normalized to JPEG with `sharp` and persisted on a mounted volume.

---

## Screenshots

### Marketplace Browse & Filters
![KBU Market browse feed](docs/screenshots/marketplace.png)

### Community Impact Dashboard
![KBU Market community impact dashboard](docs/screenshots/impact.png)

---

## Demo Accounts

When `DEMO_LOGIN` is enabled (default for demo environments), anyone can test multi-user bidding immediately from `/signup` or any live auction room:

| Account | Role | Campus | Faculty | Starting Wallet |
| --- | --- | --- | --- | ---: |
| **Join as guest judge** (one-tap) | Student (Demo) | Romklao | Other | 2,000 KBU Coins |
| **Mali S.** (`demo-mali`) | Student (Demo) | Romklao | Engineering | 2,000 KBU Coins |
| **Niran P.** (`demo-niran`) | Student (Demo) | Pattanakarn | Business Administration | 2,000 KBU Coins |
| **Pim T.** (`demo-pim`) | Student (Demo) | Romklao | Architecture | 2,000 KBU Coins |

Or register your own account with any `@ms.kbu.ac.th` (`u` + 12 digits) or `@kbu.ac.th` email.

---

## Run with Docker Compose

From `C:\dev\kbu-market` (or your checkout directory) with Docker installed:

```powershell
Copy-Item .env.example .env   # First run only
docker compose up -d --build --wait
```

- Local app: `http://localhost:3000`
- Health check: `GET /api/health`
- Public phone demo URL (via included `cloudflared` quick tunnel):
  ```powershell
  docker compose logs tunnel
  ```

On startup, the container runs `prisma migrate deploy` and seeds sample data **only when the `Item` table is empty** (existing listings, users, and uploaded photos in named volumes are never wiped).

### Local Development (without Docker for Next.js)

Requires **Node.js 22+**:

```sh
docker compose up -d --wait db
npm ci
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, standalone output), React 19, TypeScript |
| Styling & Icons | Tailwind CSS v4, shadcn-style UI primitives, `lucide-react` |
| Database & ORM | PostgreSQL 17, Prisma 6 (serialized advisory locks for atomic bids & settlement) |
| Real-time | Server-Sent Events (SSE) + automatic polling fallback |
| Image Processing | Client canvas pre-resize + server-side `sharp` (JPEG, PNG, WebP → JPEG) |
| QR Codes | `qrcode-generator` SVG rendering |
| Deployment | Multi-stage Docker build, Docker Compose, Railway + Cloudflare Quick Tunnel |

---

## What’s Mocked (Demo Prototype)

- **KBU Coins Wallet:** Users start with 2,000 simulated KBU Coins (no cash value; listings display prices in Thai baht `฿` for familiarity while demo balances settle in KBU Coins).
- **KBU Email Check:** Validates `@ms.kbu.ac.th` / `@kbu.ac.th` format locally rather than KBU SSO. Set `DEMO_LOGIN=0` and `DEMO_SEED=0` for a clean pilot.
- **Impact Estimates:** Uses illustrative per-category waste and CO₂e factors and a simulated 10% auction community fund; all dashboards are clearly labeled **Demo data**.

---

## AI Tools Used

Built with AI-assisted engineering workflows (**Google Antigravity / Gemini** and **OpenAI Codex**) for architecture design, full-stack TypeScript/Next.js/Prisma implementation, bilingual TH/EN localization, responsive mobile QA at 390px, and deployment hardening. All code was reviewed, built (`npm run build`), and verified against a live PostgreSQL database before pushing.
