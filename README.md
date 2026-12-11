# KBU Market

A second-hand marketplace for Kasem Bundit University students at Romklao and Pattanakarn, built for the Life at KBU hackathon.

## Local setup

Copy `.env.example` to `.env` and run `npm ci`. From Windows, run `wsl docker compose up -d db`, then `npx prisma migrate deploy`, `npx prisma db seed` and `npm run dev`.

## Docker demo

Run `wsl docker compose up -d --build` from the repository. Run `wsl docker compose logs tunnel` to find the public `trycloudflare.com` URL. The local app is at http://localhost:3000.

Run `wsl docker compose exec -e FORCE_RESEED=1 app npx prisma db seed` to refresh the original demo listings and flash timers. Demo accounts retain their wallets and user-created listings. Keep `DEMO_LOGIN=0` and `DEMO_SEED=0` on a deployment meant for real users.

## What's mocked

KBU Verified uses a 10–13-digit student ID format check. KBU Coins start at 2,000 and have no monetary value. Demo listings and accounts are labeled in the app.

## Screenshots

Add marketplace and bidding room screenshots after the demo is running.
