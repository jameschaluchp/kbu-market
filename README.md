# KBU Market

**Find it on campus.** KBU Market helps Kasem Bundit University students at Romklao and Pattanakarn trade the things they need for class and dorm life. Built for the **Life at KBU** hackathon.

## What you can do

- Browse campus finds by keyword and category, with countdowns and quick bids for flash auctions.
- Post a flash auction, normal auction, fixed-price item, or free Pass-it-on listing with a photo.
- Open an auction from its QR code, bid live and get an on-screen outbid alert. A bid in the final 10 seconds adds 10 seconds.
- Win, buy or reserve an item. Trade partners can see each other’s LINE ID and choose a public drop-off point on the seller’s campus.
- Review listings, bids, wins and your KBU Coins ledger. See campus reuse estimates and the demo community fund.

## Run the demo

From PowerShell in `C:\dev\kbu-market` with Docker running in WSL2 Ubuntu:

```powershell
Copy-Item .env.example .env   # First run only
wsl docker compose up -d --build --wait
wsl docker compose logs tunnel
```

Open the latest `https://…trycloudflare.com` URL from the tunnel logs on each phone. The local app listens at `http://localhost:3000` within WSL. Cloudflare Quick Tunnels use the room’s short-polling path for live updates. The public URL changes on tunnel restart. [Cloudflare Quick Tunnel docs](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

If WSL on this PC stops the Docker daemon while idle, keep a PowerShell terminal running `wsl docker compose logs -f app tunnel` from the repo during the demo, or run `wsl docker compose up --build` in the foreground.

The app waits for PostgreSQL, runs `prisma migrate deploy`, and seeds a new database. Database rows and uploaded JPEGs are stored in named volumes. To refresh the flash demo timers without resetting wallets or deleting student listings:

```powershell
wsl docker compose exec -e FORCE_RESEED=1 app npx prisma db seed
```

Old, untouched seed listings are closed on refresh. Listings with bids placed during the demo remain available until their auction ends. To stop the demo while preserving volumes, run `wsl docker compose down`.

## Local development

Use Node.js 22 or newer. Copy `.env.example` to `.env`. Run the commands in an environment that can reach the Compose database over its published loopback port. If Windows cannot reach the WSL database, run Node and npm from Ubuntu with its own dependencies installed. Use a checkout in the Ubuntu filesystem when alternating between Windows and Linux installs.

```sh
docker compose up -d --wait db
npm ci
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

If running npm from PowerShell with WSL localhost forwarding, use `wsl docker compose up -d --wait db` for the first command. Run `npm run build` to check the production bundle.

## Demo script

1. Refresh the seed just before presenting. Open the tunnel in two separate browsers. Join as **Mali S.** in one and **Pim T.** in the other.
2. As Mali, post a one-minute flash auction with a photo. Select **Scan to bid** and open the QR code on a second phone. Join as **Pim T.** and bid. In a third browser, join as **Niran P.** and outbid Pim in the final 10 seconds. Show the extension and outbid alert.
3. Let the timer expire. Compare the winner and seller screens. The winner’s mock wallet is debited once and the seller is credited once. Choose a campus drop-off point and check that it appears for the other trade partner.
4. Open Profile to show the wallet ledger. Open Impact to show the new trade in the campus reuse totals.

## Tech choices

| Choice | Why |
| --- | --- |
| Next.js App Router + TypeScript | Server-rendered listings with small client interactions. A standalone Node build runs identically in Compose and on a container host. |
| Tailwind + shadcn tokens and components | A high-contrast orange theme, shared controls, and mobile navigation and action bars. |
| PostgreSQL 17 + Prisma | One authoritative database for listings and coin balances. Transactions and a database lock serialize competing offers and settle winners exactly once. |
| SSE + polling | SSE invalidates the room immediately on a direct connection. Polling catches up after interruptions, across replicas, and on Cloudflare Quick Tunnels. |
| JPEG uploads on a volume | Phone photos are resized to 800 px on the client and normalized again on the server. A volume persists them across container restarts. |
| Docker Compose + Cloudflare | One command starts app, database and public demo access, without requiring a Cloudflare account. |

## What’s mocked

- **KBU verification** checks for a unique 10–13-digit student ID. This is a demo gate. Use sample IDs and LINE IDs when presenting.
- **KBU Coins** start at 2,000. Auction wins and fixed-price purchases transfer coins inside the demo ledger. They have no cash value. Payments are simulated.
- **Credit score** and any payment confirmation are demo signals. No credit bureau or payment provider is involved.
- **Impact** uses sales and free reservations in the database. The display is labeled demo data. The fund is 10% of settled auction prices and is displayed as an estimate.

| Category | Waste kg/item | CO₂e kg/item |
| --- | ---: | ---: |
| Books | 0.6 | 1.2 |
| Uniforms | 0.5 | 3.0 |
| Calculators | 0.2 | 2.5 |
| Electronics | 0.8 | 8.0 |
| Dorm & furniture | 5.0 | 12.0 |
| Tools & model-making | 0.7 | 3.5 |
| Other | 0.4 | 1.0 |

## Limitations and next steps

The prototype uses one browser session per signup and a mock verification rule. Demo users have a one-tap sign-in. Deployment for the university would need KBU SSO and verified student eligibility. Use `DEMO_LOGIN=0` and `DEMO_SEED=0` for an empty pilot environment.

Auctions settle when an app read encounters the deadline. A scheduled settlement worker, push notifications, real payments and institutional moderation are next steps. Images are local to one app volume. Move to object storage and shared event delivery before running multiple replicas. The impact factors are illustrative. Validate them against campus reuse data before reporting actual savings.

## Railway or Render backup

- **Railway** — Deploy this repo’s Dockerfile, add Postgres, and pass its private `DATABASE_URL` to the app. Generate a public domain. Attach a volume at `/app/uploads` for persistent photos and use `/api/health` as the health path. [Railway Dockerfiles](https://docs.railway.com/builds/dockerfiles)
- **Render** — Create a Docker web service and Render Postgres in the same region. Set `DATABASE_URL` to the internal database URL. The image reads the platform’s `PORT`. Attach a persistent disk with a writable mount and set `UPLOAD_DIR` to that path. Set the health-check path to `/api/health`. [Render Docker](https://render.com/docs/docker), [Render persistent disks](https://render.com/docs/disks)

## Screenshots

Marketplace, bidding room and winner screen screenshots go here.
