import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/** Centralized query keys so invalidation stays consistent across the app. */
export const qk = {
  feed: ['feed'] as const,
  post: (id: string) => ['post', id] as const,
  userPosts: (userId: string) => ['userPosts', userId] as const,
  taggedPosts: (userId: string) => ['taggedPosts', userId] as const,
  profile: (id: string) => ['profile', id] as const,
  userSearch: (q: string) => ['userSearch', q] as const,
};
