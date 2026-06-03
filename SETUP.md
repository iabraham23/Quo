# Getting Quo running

You'll need **Node 20+** (you have 24 ✓) and the **Expo Go** app on your phone, or an iOS
Simulator / Android Emulator.

## 1. Create a Supabase project

1. Go to https://supabase.com → **New project**. Pick a name and a strong database password.
2. Wait ~2 minutes for it to provision.

## 2. Create the database schema

1. In your project: **SQL Editor** → **New query**.
2. Open [`supabase/schema.sql`](supabase/schema.sql) from this repo, copy the whole file, paste it in, and click **Run**.
   - This creates `profiles`, `posts`, `post_tags`, all Row-Level-Security policies, the
     signup trigger that auto-creates a profile, and the public `posts` storage bucket.

## 3. (Recommended for development) Turn off email confirmation

So you can sign up and use the app immediately without clicking an email link:

- **Authentication** → **Sign In / Providers** → **Email** → turn **Confirm email** off → Save.
- (Turn it back on before you ship to real users.)

## 4. Wire up the app's environment

1. In Supabase: **Project Settings** → **Data API** → copy the **Project URL**.
2. **Project Settings** → **API Keys** → copy the **anon / public** key.
3. In this repo, copy the example env file and paste your values:

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR-REF.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
   ```

   > These are safe to ship in a client app — RLS is what protects your data, not the anon key.

## 5. Run it

```bash
npm start
```

Press **i** (iOS simulator), **a** (Android emulator), or scan the QR code with **Expo Go**.
If you change `.env`, restart with `npx expo start -c` to clear the cache.

## 6. Try the tagged feature end to end

1. **Sign up** with an email, password, and username. Create a **second** account too (you need
   someone to tag — sign out from the Profile tab, then sign up again).
2. On the **➕ Create** tab: choose a photo → **tap the photo** to drop a tag → search and pick a
   user → add a caption → **Share**.
3. On the **Home** feed, tap a tag pin to jump to that person's profile.
4. On a profile, open the **Tagged** tab — the post you were tagged in appears there. 🎉

## Troubleshooting

- **"Missing Supabase environment variables"** → `.env` isn't set or Metro cached the old value.
  Fix `.env`, then `npx expo start -c`.
- **Sign-up says "check your email"** → email confirmation is still on (step 3), or confirm via the
  emailed link.
- **Image upload fails** → make sure step 2 ran fully (the `posts` bucket + storage policies).
- **No users to tag** → you need at least two accounts; create a second one.
