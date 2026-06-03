---
name: quo-feature-development
description: Architecture, conventions, and step-by-step workflow for building features in the Quo app (React Native + Expo Router + Supabase + TanStack Query). Use when adding screens, data access, auth-gated routes, image upload, or anything touching the tagging/posts/profiles data model.
metadata:
  type: project
---

# Building features in Quo

Quo is React Native + Expo Router + Supabase, recreating Instagram-style photo tagging.
Follow these patterns so the codebase stays consistent. See `AGENTS.md` for the project map and
`supabase/schema.sql` for the data model.

## Layered architecture (never skip a layer)

```
Screen (src/app/**)  →  useQuery/useMutation (TanStack Query)  →  features/*/api.ts  →  supabase
```

- **Screens** render and handle interaction. They must NOT call `supabase` directly.
- **`features/<domain>/api.ts`** owns every Supabase query/mutation for that domain. Plain async
  functions that throw on error (`if (error) throw error`).
- **TanStack Query** wraps those functions in screens. Query keys live centrally in
  `src/lib/queryClient.ts` as `qk`. After a mutation, invalidate the affected `qk.*` keys.

## Recipe: add a data-backed feature

1. **Schema first.** Add/adjust tables in `supabase/schema.sql`, including RLS policies
   (every table has RLS — default-deny, then add explicit `select`/`insert`/`update`/`delete`).
   Re-run the file in the Supabase SQL editor.
2. **Types.** Reflect the row shape in `src/types/db.ts`.
3. **API fn.** Add a function to the right `features/<domain>/api.ts`. Embed relations with
   PostgREST `select('*, rel:other!fkey(*)')` to avoid N+1 round-trips.
4. **Query key.** Add a key to `qk` in `src/lib/queryClient.ts`.
5. **Screen.** Add a route under `src/app/` and consume the API with `useQuery`/`useMutation`.
   Invalidate keys in `onSuccess`.

## Conventions that matter

- **Tag coordinates are normalized 0..1**, never pixels. `TaggablePhoto` does tap→normalized and
  normalized→absolute. This keeps tags correct across screen sizes. Never store pixel offsets.
- **Images:** upload via `lib/storage.uploadPostImage` (writes to `<userId>/...`, required by
  storage RLS) and store the returned *path*. Resolve to a URL at render with `publicImageUrl()`.
  Read picked files into an `ArrayBuffer` (`fetch(uri).arrayBuffer()`) — do not use Blob/FormData.
- **Auth gating** lives in `src/app/_layout.tsx` (`RootNavigator` redirects based on `useAuth()`
  session + route group). New logged-in screens go outside `(auth)`; auth screens go inside it.
- **Lists use FlashList v2.** Do NOT add `estimatedItemSize` (removed in v2). For the 3-col profile
  grids, reuse `components/PostGrid`.
- **Sharing transient state across routes** (like in-progress tags between Create and the tag
  modal): use a tiny external store with `useSyncExternalStore` (see `features/tags/draftTags.ts`),
  not navigation params for complex objects.
- **Typed routes are on:** navigate with the object form
  `router.push({ pathname: '/post/[id]', params: { id } })`, not string interpolation.

## Performance

For list jank, re-renders, animations, bundle size, or TTI, consult the
**`react-native-best-practices`** skill — it's the Callstack optimization playbook and applies
directly here.

## Before you call a feature done

```bash
npx tsc --noEmit && npx expo lint        # must both be clean
npx expo export --platform ios           # confirms the whole bundle compiles
```
Then run the app (`npm start`) and exercise the flow on a simulator/device.
