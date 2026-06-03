# Quo

A social app (React Native + Expo + Supabase) recreating Instagram's photo-tagging feature:
post a photo, tap it to tag people at specific points, and each profile has a **Tagged** tab
showing posts they appear in.

## ⚠️ Expo is versioned — read the docs for THIS SDK

This project is on **Expo SDK 56 / React Native 0.85 / React 19**. APIs change between SDKs.
Before writing Expo/RN code, consult the exact versioned docs: https://docs.expo.dev/versions/v56.0.0/

## Stack

- **Expo Router** (file-based routing, `src/app/`), typed routes + React Compiler enabled.
- **Supabase** — auth (email/password), Postgres (RLS on every table), Storage (`posts` bucket).
- **TanStack Query** for all server state (`src/lib/queryClient.ts`, keys in `qk`).
- **FlashList v2** for lists (no `estimatedItemSize` — it's removed in v2).
- **expo-image** for images, **expo-image-picker** for selecting photos.

## Project map

```
src/
  app/                       # Expo Router routes
    _layout.tsx              # Providers (Query, Auth, Theme) + auth gate (redirects)
    (auth)/                  # sign-in, sign-up  (shown when logged out)
    (tabs)/                  # index=Feed, create=New post, profile=Me
    post/[id].tsx            # Post detail with tag pins + tagged-people list
    profile/[id].tsx         # Any user's profile
    tag-users.tsx            # Modal: search + pick a person to tag
  components/                # Reusable UI (PostCard, PostGrid, Avatar, tags/*)
  features/
    posts/api.ts             # getFeed / getPost / getUserPosts / createPost
    tags/api.ts              # searchUsers / getTaggedPosts / removeTag
    tags/draftTags.ts        # in-progress tags shared between Create and the tag modal
    profiles/api.ts          # getProfile / updateProfile
    profiles/ProfileView.tsx # Profile header + Posts/Tagged tabs (used by 2 routes)
  lib/                       # supabase client, queryClient, storage helpers
  providers/auth.tsx         # AuthProvider + useAuth()
  types/db.ts                # Profile / Post / PostTag / PostWithRelations
supabase/schema.sql          # Run this in the Supabase SQL editor
```

## Data model (see `supabase/schema.sql`)

- `profiles` (1:1 with `auth.users`; auto-created by a trigger on signup).
- `posts` (author, `image_path` in Storage, caption).
- `post_tags` (`post_id`, `tagged_user_id`, **normalized** `x`/`y` in 0..1 on the image).
- The **Tagged tab** = `post_tags` where `tagged_user_id = profile`, joined up to the post.

## Conventions

- **Coordinates are normalized 0..1**, never pixels — so tags survive any screen size.
  `TaggablePhoto` converts taps → normalized, and normalized → absolute when rendering pins.
- **Data access goes through `src/features/*/api.ts`**, never inline `supabase` calls in screens.
- **Server state via TanStack Query**; after a mutation, invalidate the right `qk.*` key.
- **Storage**: upload returns a *path*; store the path in the DB, resolve the URL at render with
  `publicImageUrl()`. Uploads must go to `<userId>/...` (enforced by storage RLS).
- The Supabase client is currently untyped. Once your schema is live you can regenerate strong
  types: `npx supabase gen types typescript --project-id <ref> > src/types/db.ts`.

## Commands

```bash
npm start              # Expo dev server (press i / a / w)
npx expo start -c      # start, clearing the Metro cache (use after env changes)
npx tsc --noEmit       # typecheck
npx expo lint          # lint
npx expo export --platform ios   # validate the whole JS bundle compiles
```

## Performance

The `react-native-best-practices` skill (in `.claude/skills/`) has the Callstack optimization
playbook — consult it for list/render/animation/bundle work. It's already wired here: FlashList
for lists, expo-image for images, React Compiler on for automatic memoization.
