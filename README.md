# MiQ TECH — E-Commerce & Loyalty Web Platform

**Sky Mique Technologies** | Bulawayo, Zimbabwe 💎

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 + Vite                     |
| Routing     | React Router v6                     |
| Backend/DB  | Supabase (PostgreSQL + Auth)        |
| Auth        | Supabase Auth (Email + Google OAuth)|
| Styling     | CSS custom properties (no framework)|
| Checkout    | WhatsApp Click-to-Chat API          |

---

## Project Structure

```
miqtech/
├── index.html
├── vite.config.js
├── package.json
├── .env.example                        ← Copy to .env.local
│
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql      ← Run first
│       └── 002_admin_helpers.sql       ← Run second
│
└── src/
    ├── main.jsx                        ← Entry point
    ├── App.jsx                         ← Router + providers
    │
    ├── styles/
    │   └── global.css                  ← CSS tokens + resets
    │
    ├── lib/
    │   ├── supabase.js                 ← Supabase client
    │   ├── constants.js                ← Brand config + WA helpers
    │   ├── AuthContext.jsx             ← User/session/loyalty state
    │   └── CartContext.jsx             ← Cart state (reducer)
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Navbar.jsx              ← Sticky nav + user menu
    │   │   ├── Footer.jsx              ← Links + hours + contact
    │   │   ├── FloatingActions.jsx     ← WA button / cart pill
    │   │   └── UI.jsx                  ← Button, Input, Badge, Card, Alert...
    │   │
    │   └── shop/
    │       ├── ProductCard.jsx         ← Individual product tile
    │       └── CartDrawer.jsx          ← Slide-in cart + points redeem
    │
    └── pages/
        ├── StorePage.jsx               ← Hero + catalog + search
        ├── LoginPage.jsx               ← Login / Signup / Reset
        ├── AmazonPage.jsx              ← Amazon import concierge
        ├── LoyaltyPage.jsx             ← Points balance + history + tiers
        ├── AccountPage.jsx             ← Profile settings
        ├── AdminPage.jsx               ← Product CRUD + points awarding
        └── NotFoundPage.jsx            ← 404
```

---

## Setup: Step by Step

### 1. Install dependencies

```bash
npm install
```

### 2. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Choose a region close to Zimbabwe (e.g. **Europe West**)
3. Copy your **Project URL** and **anon public key** from:
   `Settings → API`

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### 4. Run the database migrations

In Supabase Dashboard → **SQL Editor** → New Query:

1. Paste and run `supabase/migrations/001_initial_schema.sql`
2. Paste and run `supabase/migrations/002_admin_helpers.sql`

This creates all tables, RLS policies, triggers, and seeds the full product catalogue.

### 5. Enable Google OAuth (optional)

In Supabase Dashboard → **Authentication → Providers → Google**:

1. Enable Google
2. Add your Google OAuth Client ID and Secret
   (Get these from [console.cloud.google.com](https://console.cloud.google.com))
3. Add your site URL to the redirect allow-list

### 6. Make yourself an admin

After creating your account via the website:

```sql
-- Run in Supabase SQL Editor
UPDATE profiles SET role = 'admin' WHERE id = (
  SELECT id FROM auth.users WHERE email = 'your@email.com'
);
```

### 7. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Deploying to Vercel (free)

```bash
npm install -g vercel
vercel
```

Add your env vars in: Vercel Dashboard → Project → Settings → Environment Variables

Then add your Vercel URL to Supabase:
- `Authentication → URL Configuration → Site URL`
- `Authentication → URL Configuration → Redirect URLs`

---

## Loyalty Points System

| Action              | Points          |
|---------------------|-----------------|
| Earn rate           | 10 pts per $1   |
| Redeem rate         | 100 pts = $1 off|
| Bronze tier         | 0+ lifetime pts |
| Silver tier         | 1,000+ pts      |
| Gold tier           | 5,000+ pts      |
| Diamond tier        | 10,000+ pts     |

**How to award points after a WhatsApp order:**
1. Go to `/admin` (you must have admin role)
2. Click **Award Points** tab
3. Enter the customer's email, points amount, and an order reference
4. The customer sees the transaction in their Loyalty page instantly

---

## WhatsApp Numbers

The app alternates between two numbers for load balancing:
- Primary:   `+263 773 381 033`
- Secondary: `+263 713 281 910`

To change these, edit `src/lib/constants.js`.

---

## Adding / Editing Products

As an admin, go to `/admin`:

- **Products tab** — toggle stock on/off, edit price/specs/badge inline, delete
- **Add Product tab** — fill in details and publish immediately
- Changes are live instantly (fetched directly from Supabase on page load)

---

## Next Steps (Phase 2 suggestions)

- [ ] Order history page (log WhatsApp orders manually or via webhook)
- [ ] Product image uploads (Supabase Storage)
- [ ] SMS/WhatsApp notifications when points are awarded
- [ ] Wholesale pricing tier toggle per product
- [ ] Bulk CSV product import for the admin panel
- [ ] Repair/service booking form
