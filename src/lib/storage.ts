import { supabase } from '@/lib/supabase';

const POSTS_BUCKET = 'posts';

/**
 * Uploads a locally-picked image to the `posts` storage bucket under the user's
 * own folder (`<userId>/<file>`), which is what the storage RLS policy requires.
 * Returns the storage path (not the URL) — store the path in the DB and resolve
 * the URL at render time with `publicImageUrl`.
 */
export async function uploadPostImage(localUri: string, userId: string): Promise<string> {
  const ext = (localUri.split('.').pop() ?? 'jpg').toLowerCase().split('?')[0];
  const contentType = ext === 'png' ? 'image/png' : 'image/jpeg';
  const path = `${userId}/${Date.now()}.${ext}`;

  // RN-friendly: read the file into an ArrayBuffer and hand it to storage.
  const arrayBuffer = await fetch(localUri).then((res) => res.arrayBuffer());

  const { error } = await supabase.storage.from(POSTS_BUCKET).upload(path, arrayBuffer, {
    contentType,
    upsert: false,
  });
  if (error) throw error;

  return path;
}

/** Resolves a stored image path to a public URL for <Image source={{ uri }} />. */
export function publicImageUrl(path: string): string {
  return supabase.storage.from(POSTS_BUCKET).getPublicUrl(path).data.publicUrl;
}
