# Kindling

A habit tracker drawn as a fire. Every day you do the thing, its flame grows; keep it up and it becomes a bonfire.

**Live:** https://kindling-pink.vercel.app

## What it does

- Habits for every day, or for a number of days a week; the streak counts days or weeks to match
- Mark today in one press, or go back to a day you forgot
- A flame for each habit that grows with its streak, and a campfire for the whole day
- A map of the last twelve months, which works from the keyboard too
- A demo with five months of sample days, no account needed

## How it is built

- Vue 3.5, Vue Router, TypeScript, Vite, Tailwind CSS 4 and Reka UI
- Supabase for accounts and data. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- TanStack Query for what the server knows, Pinia for who is signed in
- English and Arabic, light and dark
- A press shows at once and is taken back if it couldn't be saved

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `kindling` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins** for the demo.

`pnpm check` runs the formatting, lint, type and test checks.

Typefaces: Fredoka and Baloo Bhaijaan 2.
