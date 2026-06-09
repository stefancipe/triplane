# Itinerary Planner

Plan multi-stop trips on Google Maps. Add stops and accommodation, set arrival/departure times with notes, and share a read-only link with travel companions.

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Supabase** (Auth, PostgreSQL, RLS)
- **Google Maps** (Maps JS, Places, Directions APIs)
- **Tailwind CSS** + shadcn-style UI components

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (client) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (share page only, server-side) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Browser Maps JS key (domain-restricted) |
| `GOOGLE_MAPS_SERVER_KEY` | Server key for Places + Directions APIs |
| `NEXT_PUBLIC_APP_URL` | App URL (e.g. `http://localhost:3000`) |

### 3. Run database migration

In the [Supabase SQL Editor](https://supabase.com/dashboard), run each migration in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_ensure_profiles.sql`

Migration 002 backfills missing profiles for existing users and fixes the "Key is not present in table profiles" error when creating trips.

### 4. Enable Google OAuth (optional)

In Supabase Dashboard → Authentication → Providers → Google, add your OAuth credentials.

Redirect URL: `http://localhost:3000/auth/callback`

### 5. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Dashboard** — list, create, and delete trips
- **Trip editor** — map + stop list split view
- **Add stops** — click map or search via Places autocomplete
- **Stop details** — arrival/departure times, notes, visit vs accommodation
- **Drag-and-drop** — reorder stops
- **Route display** — polyline between stops via Directions API
- **Share link** — read-only view at `/share/[token]`

## Google Cloud APIs

Enable in [Google Cloud Console](https://console.cloud.google.com/):

- Maps JavaScript API
- Places API
- Directions API
- Geocoding API

Restrict the browser key to your domain. Keep the server key unrestricted but secret (server-only).
