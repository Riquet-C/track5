-- These functions run as their owner to aggregate every user's ratings, and only return totals:
-- no user id or individual rating leaves them.
-- Ceiling: they scan all ratings on each call; switch to a materialized view refreshed by pg_cron
-- once the ratings table grows past a few hundred thousand rows.

create function public.global_album_ranking()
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
    group by track.album_id
  ),
  user_album_scores as (
    select track.album_id, rating.user_id, sum(points.points)::numeric / album_sizes.track_count as score
    from public.ratings rating
    join public.tracks track on track.id = rating.track_id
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

create function public.global_song_tier_counts(requested_tier public.rating_tier, max_songs integer)
returns table (
  track_id bigint,
  deezer_id bigint,
  title text,
  album_title text,
  cover_url text,
  vote_count integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select track.id, track.deezer_id, track.title, album.title, album.cover_url, count(*)::integer as vote_count
  from public.ratings rating
  join public.tracks track on track.id = rating.track_id
  join public.albums album on album.id = track.album_id
  where rating.tier = requested_tier
  group by track.id, album.id
  order by vote_count desc, album.position, track.track_number
  limit max_songs;
$$;

create function public.global_voter_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct rating.user_id)::integer from public.ratings rating;
$$;

revoke execute on function public.global_album_ranking() from public;
revoke execute on function public.global_song_tier_counts(public.rating_tier, integer) from public;
revoke execute on function public.global_voter_count() from public;

grant execute on function public.global_album_ranking() to anon, authenticated;
grant execute on function public.global_song_tier_counts(public.rating_tier, integer) to anon, authenticated;
grant execute on function public.global_voter_count() to anon, authenticated;
