# Production Deployment Guide: VS Educare (Supabase + Cloudflare R2 + Hosting)

This repository is configured to run seamlessly locally (`data/vseducare-db.json`) and scale into production with **Supabase (PostgreSQL + Auth)** and **Cloudflare R2 (10 GB Free Study Notes & Question Paper Storage)**.

---

## 1. Supabase Setup (PostgreSQL Database & Auth)

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** -> paste the full contents of `supabase/schema.sql` -> click **Run**.
3. Go to **Authentication > Providers > Google** and enable Google Sign-In using your Google Cloud OAuth Client ID & Secret.
4. Go to **Project Settings > API** and copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (keep server-side only)

---

## 2. Cloudflare R2 Storage Setup (10 GB Free PDFs & Question Papers)

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com) -> **R2 Object Storage**.
2. Activate R2 using your verified PayPal/card payment method (free tier includes **10 GB/month storage** and **$0 egress/bandwidth fees**).
3. Click **Create bucket** -> name it `vseducare-notes` (leave public access **OFF** so paid PDFs stay private).
4. Upload your PDFs using keys matching `src/lib/r2.ts`, for example:
   - `notes/class-10/cbse-maths-formula-masterbook.pdf`
   - `notes/class-10/cbse-science-concept-maps.pdf`
   - `notes/class-10/cbse-sst-timeline-bank.pdf`
   - `notes/class-9/icse-maths-geometry-algebra-pack.pdf`
   - `notes/class-12/calculus-integration-formula-bible.pdf`
5. Go to **R2 > Manage R2 API Tokens > Create API token** with **Object Read & Write** permissions on `vseducare-notes`.
6. Copy:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME=vseducare-notes`

Our backend endpoint `GET /api/notes/download` automatically generates short-lived (5-minute) signed Cloudflare R2 download URLs only for signed-in students or verified paid Order References (`VSE-YYYY-...`).

---

## 3. Deploying Live in Market

### Recommended Fastest Path (Vercel App + Cloudflare DNS)
Because this app uses Next.js 16 dynamic `/api/*` Route Handlers:
1. Push your clean repo to GitHub (`git add . && git commit -m "launch: production setup" && git push`).
2. Import the repository at [vercel.com](https://vercel.com), add all environment variables from `.env.example` (set `ALLOW_DEMO_OTP=false` and `ADMIN_EMAILS=your@gmail.com`).
3. Deploy (live in ~2 minutes) and point your custom domain DNS through **Cloudflare** for free SSL & edge protection.

### Optional 100% Cloudflare Workers Path
If you want to host the Next.js server directly inside Cloudflare Workers instead of Vercel, install `@opennextjs/cloudflare` (`npm i -D @opennextjs/cloudflare`), configure `open-next.config.ts`, and deploy via `npx wrangler deploy`.
