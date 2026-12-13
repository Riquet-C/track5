-- Hosted projects do not grant the Data API roles anything by default: each role gets only what it uses.
-- Row level security still decides which rows those grants reach.

grant select on public.albums, public.tracks, public.tier_points, public.challenges, public.challenge_items
  to anon, authenticated;

grant select, insert, update, delete on public.ratings to authenticated;
grant select, insert, delete on public.challenge_rankings to authenticated;

grant select on public.my_album_scores to anon, authenticated;

-- The preview edge function reads the catalog and maintains the shared preview link cache.
grant select on public.tracks to service_role;
grant select, insert, update on public.preview_cache to service_role;
