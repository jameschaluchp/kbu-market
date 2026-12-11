# KBU Market — 5-Minute Pitch & Demo Script

**Tagline:** *Buy, bid, and pass it on across campus.*
**Audience:** Life at KBU hackathon judges
**Total time:** 5 minutes (live multi-device demo + Q&A prep)

---

## Pre-Flight Checklist (5 minutes before presenting)

1. Start or verify the stack in PowerShell from `C:\dev\kbu-market`:
   ```powershell
   wsl docker compose up -d --build --wait
   wsl docker compose exec -e FORCE_RESEED=1 app npx prisma db seed
   wsl docker compose logs tunnel
   ```
2. Copy the latest `https://…trycloudflare.com` URL from the tunnel logs.

### Resetting the live demo data on Railway

Seeded auctions end within about 5 hours (the longest is 310 minutes), so reset the demo data on the morning of the pitch. `prisma/seed.cjs` runs `FORCE_RESEED=1` on container startup:

1. In Railway, open the app service → **Variables** and set `FORCE_RESEED=1` (keep `DEMO_SEED=1`).
2. Redeploy or restart the service. On startup the container runs `prisma migrate deploy`, then the seed. With `FORCE_RESEED=1` the seed deletes all listings and everything tied to them (bids, reservations, ratings, reports, trade chat messages, item wallet transactions), resets every wallet to 2,000 starter coins, and recreates the demo listings with fresh end times. User accounts, sessions, and uploaded photo files are kept.
3. Check the deploy logs for `FORCE_RESEED=1: deleted …` followed by `Demo listings refreshed…`.
4. Set `FORCE_RESEED` back to `0` so later restarts don't wipe the data again. Changing the variable redeploys the service, and that restart skips the seed because listings already exist.

Without `FORCE_RESEED=1`, the seed only runs when the `Item` table is empty.

3. Open **three separate browser sessions** (e.g., laptop + two phones, or regular window + incognito + phone):
   - **Device A (Laptop / Projector):** Sign in as **Mali S.** (Engineering · Romklao)
   - **Device B (Phone 1):** Sign in as **Pim T.** (Architecture & Design · Romklao)
   - **Device C (Phone 2):** Sign in as **Niran P.** (Business Administration · Pattanakarn)
4. Keep a real item on the desk (calculator, textbook, or water bottle) to photograph live during the pitch.

---

## Timed 5-Minute Pitch Script

### 0:00 – 0:45 · Hook & Campus Problem (45s)
> “Every semester at Kasem Bundit University, hundreds of textbooks, calculators, lab coats, uniforms, and dorm fans get left behind or thrown out — while incoming freshmen buy the exact same items brand new.
>
> Today, students try to resell in scattered Facebook groups and LINE chats. Posts get buried, prices are guesswork, and meeting strangers off-campus feels risky.
>
> We built **KBU Market**: a campus-only marketplace and live auction room for Romklao and Pattanakarn students.”

*Show **Device A (Laptop)** on the homepage (`/`).*

---

### 0:45 – 1:30 · Marketplace Tour (45s)
- Point out the clean, familiar **eBay-style layout** in KBU orange and white:
  - Instant search, category tabs with icons (*Books, Uniforms, Calculators, Electronics, Dorm & furniture, Tools & model-making*), and campus/price (`฿`) filters.
  - Four campus-friendly sale formats: **Flash Auctions** (1–5 min starting at ฿1), **Standard Auctions**, **Buy It Now**, and **Pass It On** (free student-to-student giveaways).
  - **Watchlist hearts** on cards so students can save items they want to track.
  - **KBU Verified** student accounts (10–13 digit KBU student ID gate in this prototype, ready for KBU SSO).

> “Notice every listing shows clear Thai baht pricing, live countdowns, and which campus the item is on — Romklao or Pattanakarn.”

---

### 1:30 – 3:15 · Live Multi-Phone Flash Auction & Handover (1m 45s)
1. **Post live (Device A — Mali S.):**
   - Click **Post item** (`/post`), snap or pick a photo of the desk item (automatically resized to an 800 px JPEG on the client and validated with `sharp` on the server).
   - Select **Flash auction** and **1 minute** duration, then click **Publish listing**.
   - Click **Scan to bid** to display the live QR code on the projector.
2. **Bid from phones (Device B — Pim T. & Device C — Niran P.):**
   - On **Device B (Pim)**, scan the QR code (or find it in the feed) and tap **`+฿5`**. Point out the instant update on the projector.
   - On **Device C (Niran)**, place a higher bid (`+฿10` or custom baht amount).
   - Show **Device B (Pim)** immediately displaying the live **“You’ve been outbid”** bell alert and updated bid history.
   - Mention the **10-second anti-snipe rule**: a bid in the final 10 seconds extends the timer by 10 seconds so everyone gets a fair chance.
3. **Automatic Settlement & Safe Handover:**
   - Let the 1-minute countdown hit `0:00`.
   - Show both screens settle automatically:
     - Winner’s mock KBU Coins wallet is debited **once**; seller is credited **once**.
     - **LINE IDs** are revealed **only** to the two trade partners — never publicly.
     - Mali picks a public campus meeting point (e.g., **Romklao · Library entrance**) and saves it; show it appear on the winner’s screen immediately.

> “No off-campus meetups, no exposed personal LINE IDs to strangers, and zero double-spending — even when two students tap bid at the exact same millisecond.”

---

### 3:15 – 4:15 · Wallet Ledger & Community Impact Dashboard (1m 00s)
1. **Profile & KBU Coins Wallet (`/profile`):**
   - Show student info (**Name, Student ID, Faculty, Campus, LINE ID, KBU Verified**).
   - Show the **KBU Coins wallet** card: live balance, available vs. held-in-bids coins, and the transaction ledger (`Starter`, `Sale`, `Purchase`).
   - Click through the **My listings**, **My bids**, and **My wins** tabs.
2. **Community Impact Dashboard (`/impact`):**
   - Highlight the big-number campus impact metrics (clearly labeled **Demo data**):
     - **Items reused** (sales + free Pass-it-on reservations)
     - **Estimated kg saved** (waste diverted from landfill)
     - **Estimated CO₂e avoided**
     - **Community fund estimate** = **10%** of settled auction totals, showing how student auctions can fund KBU student clubs or textbook scholarships.
   - Show the **Romklao vs. Pattanakarn** breakdown and category factors table.

---

### 4:15 – 5:00 · Technical Reliability, Roadmap & Close (45s)
> “Under the hood, KBU Market runs Next.js App Router, TypeScript, Tailwind, and PostgreSQL 17 with Prisma. Every bid and settlement runs inside a serialized PostgreSQL advisory lock so concurrent offers can never overspend or double-settle, and live rooms pair Server-Sent Events with automatic polling so they stay resilient on campus Wi-Fi and mobile networks.
>
> For a full university rollout, our next steps are KBU SSO login, PromptPay / real escrow integration, post-trade student ratings and item reporting — whose database models are already in place — plus campus club partnerships for the 10% community fund.
>
> **KBU Market**: keeping student gear affordable, safe, and circulating across Romklao and Pattanakarn. Thank you!”

---

## Backup Plan & Judge Q&A Crib Sheet

- **If venue Wi-Fi drops:** Run locally on `http://localhost:3000` with two side-by-side browser profiles (normal + incognito) — SSE works instantly over loopback with zero internet required.
- **“How do you prevent fake accounts or scams?”**
  - Currently gated by a unique KBU student ID format + verified badge; production replaces this with KBU SSO (`@kbu.ac.th`). LINE IDs stay hidden until a trade closes, and handovers default to public campus landmarks (Library entrance, Main canteen, Front gate). `Rating` and `Report` tables are already modeled in `prisma/schema.prisma`.
- **“Why KBU Coins in the wallet and Thai baht (`฿`) on listings?”**
  - Students think in Thai baht when pricing a ฿120 textbook or ฿180 uniform. For the hackathon demo, the simulated KBU Coins wallet (2,000 starter coins, 1:1 with demo prices) lets judges test real bidding, coin holds, and settlement without touching real bank accounts.
- **“What stops someone from bidding on 5 items with the same balance?”**
  - `heldCoins()` calculates every `LIVE` auction where the user is currently the leading bidder inside the serialized PostgreSQL transaction, deducting held amounts from their available balance until they are outbid or the auction settles.
