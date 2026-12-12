# Signet — User Authentication System (React + Vite + Supabase)

A production-ready user authentication and profile management application built with React, TypeScript, Vite, Tailwind CSS, and Supabase (PostgreSQL + Auth + Row Level Security).

## Features

- **User Registration**: Name, email, and strong password validation with live password requirement feedback.
- **User Login & Logout**: Server-verified authentication via Supabase Auth (`signInWithPassword` and `signOut`).
- **Protected Dashboard**: Authenticated users view and edit their profile row in PostgreSQL (`public.profiles`), inspect session/RLS metadata, and update their password.
- **Route Guards**: `ProtectedRoute` and `PublicOnlyRoute` prevent unauthorized dashboard access and redirect active sessions cleanly.
- **Row Level Security (RLS)**: PostgreSQL enforces `(select auth.uid()) = id` for all authenticated `SELECT`, `INSERT`, and `UPDATE` operations while revoking anonymous table access.
- **Automatic Profile Provisioning**: Database triggers (`handle_new_user`, `handle_updated_at`, `handle_user_email_updated`) keep `public.profiles` synchronized with `auth.users`.

## Project Structure

- `src/lib/supabase.ts` — Supabase client initialized strictly from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `src/lib/validation.ts` — Field validators, password strength evaluation, and Supabase error mapping.
- `src/context/AuthContext.tsx` — Session listener, profile loader/updater, and auth methods.
- `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`, `src/pages/DashboardPage.tsx` — Auth and dashboard views.
- `supabase/migrations/20261212071256_create_profiles.sql` — PostgreSQL table, triggers, privileges, and RLS policies.
- `vercel.json` — Vite SPA rewrite rules and security headers for Vercel deployment.

## Local Setup

1. Copy `.env.example` to `.env.local` and fill in your Supabase URL and public publishable (or anon) key:
   ```bash
   cp .env.example .env.local
   ```
2. Apply `supabase/migrations/20261212071256_create_profiles.sql` to your Supabase PostgreSQL database.
3. Install dependencies and start Vite:
   ```bash
   npm install
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Type-check and build production bundle in `dist/`
- `npm run test` — Run unit and component tests with Vitest
- `npm run lint` — Run ESLint across TypeScript sources
