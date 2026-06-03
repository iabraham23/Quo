import { supabase } from '@/lib/supabase';
import type { PostWithRelations, Profile } from '@/types/db';

/** Search profiles by username/display name to tag. Excludes the current user. */
export async function searchUsers(query: string, excludeUserId: string): Promise<Profile[]> {
  const q = query.trim();
  let request = supabase.from('profiles').select('*').neq('id', excludeUserId).limit(25);

  if (q.length > 0) {
    request = request.or(`username.ilike.%${q}%,display_name.ilike.%${q}%`);
  }

  const { data, error } = await request.order('username');
  if (error) throw error;
  return data ?? [];
}

/**
 * The "Tagged" tab: every post where this user has been tagged, newest tag first.
 * We query from post_tags and pull the full post (author + all its tags) up.
 */
export async function getTaggedPosts(userId: string): Promise<PostWithRelations[]> {
  const { data, error } = await supabase
    .from('post_tags')
    .select(
      `created_at,
       post:posts!post_tags_post_id_fkey(
         *,
         author:profiles!posts_author_id_fkey(*),
         tags:post_tags(*, tagged_user:profiles!post_tags_tagged_user_id_fkey(*))
       )`,
    )
    .eq('tagged_user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return ((data ?? []) as unknown as { post: PostWithRelations }[])
    .map((row) => row.post)
    .filter(Boolean);
}

/** Remove a tag (post author or the tagged user may do this — enforced by RLS). */
export async function removeTag(tagId: string) {
  const { error } = await supabase.from('post_tags').delete().eq('id', tagId);
  if (error) throw error;
}
