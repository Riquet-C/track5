-- A track without track_number belongs to an album's edition but not to its ranking:
-- it is kept for challenges (All Too Well's 5 minute version, for instance).
alter table public.tracks alter column track_number drop not null;

drop policy "Users add their own ratings" on public.ratings;
create policy "Users add their own ratings" on public.ratings
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.tracks track where track.id = track_id and track.track_number is not null)
  );

create or replace view public.my_album_scores
with (security_invoker = true)
as
select
  album.id as album_id,
  album.title,
  album.cover_url,
  album.position,
  count(track.id)::integer as track_count,
  count(rating.track_id)::integer as rated_count,
  case
    when count(rating.track_id) = count(track.id)
      then (sum(points.points)::numeric / count(track.id))
  end as score
from public.albums album
join public.tracks track on track.album_id = album.id and track.track_number is not null
left join public.ratings rating on rating.track_id = track.id and rating.user_id = (select auth.uid())
left join public.tier_points points on points.tier = rating.tier
group by album.id;

create or replace function public.global_album_ranking()
returns table (
  album_id bigint,
  title text,
  cover_url text,
  voter_count integer,
  average_score numeric,
  weighted_score numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with settings as (
    -- An album needs this many full ratings to be ranked; the same number weighs the overall mean
    -- into its score so a handful of extreme ratings cannot top the ranking.
    select 3 as min_voters, 3 as prior_weight
  ),
  album_sizes as (
    select track.album_id, count(*) as track_count
    from public.tracks track
    where track.track_number is not null
    group by track.album_id
  ),
  user_album_scores as (
    select track.album_id, rating.user_id, sum(points.points)::numeric / album_sizes.track_count as score
    from public.ratings rating
    join public.tracks track on track.id = rating.track_id and track.track_number is not null
    join public.tier_points points on points.tier = rating.tier
    join album_sizes on album_sizes.album_id = track.album_id
    group by track.album_id, rating.user_id, album_sizes.track_count
    having count(*) = album_sizes.track_count
  ),
  album_stats as (
    select user_album_scores.album_id, count(*)::integer as voter_count, avg(user_album_scores.score) as average_score
    from user_album_scores
    group by user_album_scores.album_id
  ),
  overall as (
    select avg(user_album_scores.score) as mean_score from user_album_scores
  )
  select
    album.id,
    album.title,
    album.cover_url,
    album_stats.voter_count,
    album_stats.average_score,
    (album_stats.voter_count * album_stats.average_score + settings.prior_weight * overall.mean_score)
      / (album_stats.voter_count + settings.prior_weight) as weighted_score
  from album_stats
  join public.albums album on album.id = album_stats.album_id
  cross join overall
  cross join settings
  where album_stats.voter_count >= settings.min_voters
  order by weighted_score desc, album.position;
$$;

create table public.challenges (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  description text not null,
  episode_number smallint not null,
  episode_url text not null,
  position smallint not null unique deferrable initially deferred
);

create table public.challenge_items (
  challenge_id bigint not null references public.challenges (id) on delete cascade,
  track_id bigint not null references public.tracks (id) on delete cascade,
  position smallint not null,
  -- Overrides the album title when the episode splits an album we merge (TTPD and The Anthology).
  album_label text,
  note text,
  primary key (challenge_id, track_id),
  unique (challenge_id, position) deferrable initially deferred
);

create table public.challenge_rankings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_id bigint not null,
  track_id bigint not null,
  rank smallint not null check (rank >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_id, track_id),
  foreign key (challenge_id, track_id) references public.challenge_items (challenge_id, track_id) on delete cascade,
  unique (user_id, challenge_id, rank) deferrable initially deferred
);

alter table public.challenges enable row level security;
alter table public.challenge_items enable row level security;
alter table public.challenge_rankings enable row level security;

create policy "Challenges are public" on public.challenges
  for select to anon, authenticated using (true);

create policy "Challenge items are public" on public.challenge_items
  for select to anon, authenticated using (true);

create policy "Users read their own challenge rankings" on public.challenge_rankings
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add their own challenge rankings" on public.challenge_rankings
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users remove their own challenge rankings" on public.challenge_rankings
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Replaces the caller's whole ranking at once, so a challenge is never half ranked.
create function public.save_challenge_ranking(target_challenge_id bigint, ranked_track_ids bigint[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item_count integer;
begin
  select count(*) into item_count from public.challenge_items where challenge_id = target_challenge_id;

  if cardinality(ranked_track_ids) <> item_count
    or (select count(distinct track_id) from unnest(ranked_track_ids) as track_id) <> item_count then
    raise exception 'A ranking must list every song of the challenge exactly once'
      using errcode = 'check_violation';
  end if;

  delete from public.challenge_rankings
  where user_id = (select auth.uid()) and challenge_id = target_challenge_id;

  insert into public.challenge_rankings (user_id, challenge_id, track_id, rank)
  select (select auth.uid()), target_challenge_id, ranked.track_id, ranked.rank
  from unnest(ranked_track_ids) with ordinality as ranked (track_id, rank);
end;
$$;

-- Runs as its owner to average every user's ranks; only returns totals.
create function public.global_challenge_ranking(target_challenge_id bigint)
returns table (track_id bigint, average_rank numeric, voter_count integer)
language sql
stable
security definer
set search_path = ''
as $$
  select ranking.track_id, avg(ranking.rank), count(*)::integer
  from public.challenge_rankings ranking
  where ranking.challenge_id = target_challenge_id
  group by ranking.track_id
  order by avg(ranking.rank), ranking.track_id;
$$;

revoke execute on function public.save_challenge_ranking(bigint, bigint[]) from public, anon;
revoke execute on function public.global_challenge_ranking(bigint) from public;

grant execute on function public.save_challenge_ranking(bigint, bigint[]) to authenticated;
grant execute on function public.global_challenge_ranking(bigint) to anon, authenticated;
