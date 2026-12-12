create table public.albums (
  id bigint generated always as identity primary key,
  deezer_id bigint not null unique,
  title text not null,
  release_date date not null,
  cover_url text not null,
  position smallint not null unique deferrable initially deferred
);

create table public.tracks (
  id bigint generated always as identity primary key,
  album_id bigint not null references public.albums (id) on delete cascade,
  deezer_id bigint not null unique,
  title text not null,
  track_number smallint not null,
  duration_seconds integer not null,
  youtube_id text,
  -- Unique constraints on ordering columns are deferred so a catalog re-seed can reorder within one transaction.
  unique (album_id, track_number) deferrable initially deferred
);

create type public.rating_tier as enum ('top10', 'favorite', 'banger', 'ok', 'skip');

-- Points live in a table so the scale can change without rewriting existing ratings.
create table public.tier_points (
  tier public.rating_tier primary key,
  points smallint not null
);

insert into public.tier_points (tier, points) values
  ('top10', 10),
  ('favorite', 5),
  ('banger', 3),
  ('ok', 0),
  ('skip', -3);

create table public.ratings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id bigint not null references public.tracks (id) on delete cascade,
  tier public.rating_tier not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

create index ratings_track_id_idx on public.ratings (track_id);

create function public.enforce_top10_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  max_top10_tracks constant integer := 10;
  other_top10_count integer;
begin
  if new.tier <> 'top10' then
    return new;
  end if;

  -- Serializes a user's concurrent writes so two requests cannot both pass the count check.
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));

  select count(*) into other_top10_count
  from public.ratings
  where user_id = new.user_id
    and tier = 'top10'
    and track_id <> new.track_id;

  if other_top10_count >= max_top10_tracks then
    raise exception 'TOP 10 is full: remove a song from it before adding another one'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger ratings_enforce_top10_limit
  before insert or update of tier on public.ratings
  for each row execute function public.enforce_top10_limit();

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger ratings_touch_updated_at
  before update on public.ratings
  for each row execute function public.touch_updated_at();

alter table public.albums enable row level security;
alter table public.tracks enable row level security;
alter table public.tier_points enable row level security;
alter table public.ratings enable row level security;

create policy "Albums are public" on public.albums
  for select to anon, authenticated using (true);

create policy "Tracks are public" on public.tracks
  for select to anon, authenticated using (true);

create policy "Tier points are public" on public.tier_points
  for select to anon, authenticated using (true);

create policy "Users read their own ratings" on public.ratings
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add their own ratings" on public.ratings
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users change their own ratings" on public.ratings
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users remove their own ratings" on public.ratings
  for delete to authenticated using ((select auth.uid()) = user_id);
