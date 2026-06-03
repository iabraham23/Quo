import { uploadPostImage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { DraftTag } from '@/features/tags/draftTags';
import type { PostWithRelations } from '@/types/db';

// Embed author + tags (with each tagged user) in one round-trip. The `!fkey`
// hints use the default FK constraint names from supabase/schema.sql.
const POST_SELECT = `
  *,
  author:profiles!posts_author_id_fkey(*),
  tags:post_tags(*, tagged_user:profiles!post_tags_tagged_user_id_fkey(*))
` as const;

export async function getFeed(): Promise<PostWithRelations[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as unknown as PostWithRelations[];
}

export async function getPost(id: string): Promise<PostWithRelations> {
  const { data, error } = await supabase.from('posts').select(POST_SELECT).eq('id', id).single();
  if (error) throw error;
  return data as unknown as PostWithRelations;
}

export async function getUserPosts(userId: string): Promise<PostWithRelations[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('author_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as PostWithRelations[];
}

export type CreatePostInput = {
  authorId: string;
  localImageUri: string;
  caption: string;
  tags: DraftTag[];
};

export async function createPost({ authorId, localImageUri, caption, tags }: CreatePostInput) {
  const image_path = await uploadPostImage(localImageUri, authorId);

  const { data: post, error } = await supabase
    .from('posts')
    .insert({ author_id: authorId, image_path, caption: caption.trim() || null })
    .select()
    .single();
  if (error) throw error;

  if (tags.length > 0) {
    const rows = tags.map((t) => ({
      post_id: post.id,
      tagged_user_id: t.userId,
      x: t.x,
      y: t.y,
    }));
    const { error: tagError } = await supabase.from('post_tags').insert(rows);
    if (tagError) throw tagError;
  }

  return post;
}
