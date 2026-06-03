-- =====================================================================
-- Quo schema — run this once in the Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run).
-- It is idempotent-ish: safe to re-run after dropping the tables below.
-- =====================================================================

-- To start over, uncomment:
-- drop table if exists public.post_tags cascade;
-- drop table if exists public.posts cascade;
-- drop table if exists public.profiles cascade;

-- ---------------------------------------------------------------------
-- PROFILES  (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique not null,
  display_name text,
  avatar_url   text,
  bio          text,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
-- The `username` comes from the signUp options.data passed by the app.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- POSTS
-- ---------------------------------------------------------------------
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles (id) on delete cascade,
  image_path text not null,                 -- path inside the `posts` storage bucket
  caption    text,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create index if not exists posts_author_id_idx  on public.posts (author_id);
create index if not exists posts_created_at_idx on public.posts (created_at desc);

create policy "Posts are viewable by everyone"
  on public.posts for select using (true);

create policy "Users can create their own posts"
  on public.posts for insert with check (auth.uid() = author_id);

create policy "Users can delete their own posts"
  on public.posts for delete using (auth.uid() = author_id);

-- ---------------------------------------------------------------------
-- POST TAGS  (a person tagged at a point on a photo)
-- x / y are normalized 0..1 coordinates relative to the image.
-- ---------------------------------------------------------------------
create table if not exists public.post_tags (
  id             uuid primary key default gen_random_uuid(),
  post_id        uuid not null references public.posts (id) on delete cascade,
  tagged_user_id uuid not null references public.profiles (id) on delete cascade,
  x              double precision not null check (x >= 0 and x <= 1),
  y              double precision not null check (y >= 0 and y <= 1),
  created_at     timestamptz not null default now(),
  unique (post_id, tagged_user_id)          -- one tag per person per post
);

alter table public.post_tags enable row level security;

create index if not exists post_tags_post_id_idx        on public.post_tags (post_id);
create index if not exists post_tags_tagged_user_id_idx on public.post_tags (tagged_user_id);

create policy "Tags are viewable by everyone"
  on public.post_tags for select using (true);

-- Only the post's author may tag people on it.
create policy "Post author can add tags"
  on public.post_tags for insert
  with check (
    exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
  );

-- The post author OR the tagged person may remove a tag.
create policy "Author or tagged user can remove tags"
  on public.post_tags for delete
  using (
    auth.uid() = tagged_user_id
    or exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
  );

-- ---------------------------------------------------------------------
-- STORAGE  (public bucket for post images)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('posts', 'posts', true)
on conflict (id) do nothing;

create policy "Post images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'posts');

-- Uploads must land in a folder named after the uploader's user id:  <uid>/<file>
create policy "Users can upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own images"
  on storage.objects for delete
  using (
    bucket_id = 'posts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
