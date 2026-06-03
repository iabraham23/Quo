/**
 * Database types for Quo.
 *
 * Hand-written to match supabase/schema.sql. Once your schema is deployed you can
 * regenerate a fully-typed version with:
 *   npx supabase gen types typescript --project-id <ref> > src/types/db.ts
 */

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

export type Post = {
  id: string;
  author_id: string;
  image_path: string;
  caption: string | null;
  created_at: string;
};

export type PostTag = {
  id: string;
  post_id: string;
  tagged_user_id: string;
  x: number; // normalized 0..1 horizontal position on the image
  y: number; // normalized 0..1 vertical position on the image
  created_at: string;
};

/** A post with its author and tags resolved — what most screens actually render. */
export type PostWithRelations = Post & {
  author: Profile;
  tags: (PostTag & { tagged_user: Profile })[];
};

/** Minimal shape supabase-js needs for table-level generic inference. */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & Pick<Profile, 'id' | 'username'>;
        Update: Partial<Profile>;
      };
      posts: {
        Row: Post;
        Insert: Pick<Post, 'author_id' | 'image_path'> & Partial<Post>;
        Update: Partial<Post>;
      };
      post_tags: {
        Row: PostTag;
        Insert: Pick<PostTag, 'post_id' | 'tagged_user_id' | 'x' | 'y'> & Partial<PostTag>;
        Update: Partial<PostTag>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
