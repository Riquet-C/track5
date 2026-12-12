-- An album gets a score only once every track is rated, as in the original ranking spreadsheet.
create view public.my_album_scores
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
join public.tracks track on track.album_id = album.id
left join public.ratings rating on rating.track_id = track.id and rating.user_id = (select auth.uid())
left join public.tier_points points on points.tier = rating.tier
group by album.id;

grant select on public.my_album_scores to anon, authenticated;
