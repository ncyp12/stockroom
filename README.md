# Stockroom — Furniture Inventory & Project Tracker

A multi-user inventory and project management tool for furniture companies.

## Stack

- Next.js 14 (App Router)
- Prisma + PostgreSQL (Neon recommended)
- NextAuth.js v4 with email/password
- Tailwind CSS + CSS custom properties
- TypeScript

## Setup

### 1. Clone / download the repo

```bash
git clone <your-repo-url>
cd stockroom
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in:

- `DATABASE_URL` — Your PostgreSQL connection string. [Neon free tier](https://neon.tech) is recommended:
  ```
  postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/stockroom?sslmode=require
  ```
- `NEXTAUTH_SECRET` — Generate a random secret:
  ```bash
  openssl rand -base64 32
  ```
- `NEXTAUTH_URL` — `http://localhost:3000` for local dev, your Vercel URL for production

### 4. Push the database schema

```bash
npx prisma db push
```

### 5. Seed the database

```bash
npx prisma db seed
```

This creates:
- 32 inventory items (chairs, tables, standees, etc.)
- 8 sample projects (mix of confirmed/pending, sent out/active)
- 3 default users:
  - `admin@stockroom.app` / `Admin123!`
  - `staff1@stockroom.app` / `Staff123!`
  - `staff2@stockroom.app` / `Staff123!`

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in.

## Deployment to Vercel

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Add environment variables in the Vercel dashboard:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (set to your Vercel deployment URL, e.g. `https://stockroom-xyz.vercel.app`)
4. Deploy — Vercel will auto-run `npm run build`
5. After first deployment, run the seed via Prisma Studio or your DB provider's SQL editor

## Features

### Inventory Tab
- 32 SKUs across Seating, Tables, Display & Signage, Storage & Desks categories
- Live balance calculations: vs Confirmed demand and vs All demand
- Status indicators: OK (teal), Watch (amber), Crit (red)
- Stock In / Stock Out adjustments
- Incoming shipment tracking with ETA dates
- Receive shipments to automatically add to stock

### Projects Tab
- Create projects with item allocations
- Confirm status: Confirmed / U/C Pending
- Fulfill status: Pending / Sent Out
- Mark Sent Out: deducts allocated stock from inventory
- Reopen: restores stock

### Dashboard Tab
- 8 stat cards (inventory overview + project summary)
- Critical stock alerts
- Recent activity feed

### Activity Tab
- Full audit log of all stock movements and project changes

## Business Logic

```
incomingTotal    = sum(incoming[].qty) + defect
confirmedDemand  = allocations where project.fulfill=pending AND project.confirm=confirmed
pendingDemand    = allocations where project.fulfill=pending AND project.confirm=pending
balanceConfirmed = stock + incomingTotal - confirmedDemand
balanceAll       = balanceConfirmed - pendingDemand

balanceConfirmed < 0  → CRIT (red)
balanceAll < 0        → WATCH (amber)
otherwise             → OK (teal)
```
