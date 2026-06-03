import { useSyncExternalStore } from 'react';

/**
 * Tags being composed on the Create screen, before the post is saved.
 *
 * The Create screen and the tag-picker modal are separate routes, so we share
 * the in-progress tags through this tiny external store instead of threading
 * them through navigation params. Cleared after a post is published.
 */
export type DraftTag = {
  id: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  userId: string;
  username: string;
};

let tags: DraftTag[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const draftTags = {
  add(tag: DraftTag) {
    // One tag per user per post.
    tags = [...tags.filter((t) => t.userId !== tag.userId), tag];
    emit();
  },
  remove(id: string) {
    tags = tags.filter((t) => t.id !== id);
    emit();
  },
  clear() {
    tags = [];
    emit();
  },
  snapshot: () => tags,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useDraftTags(): DraftTag[] {
  return useSyncExternalStore(draftTags.subscribe, draftTags.snapshot, draftTags.snapshot);
}
