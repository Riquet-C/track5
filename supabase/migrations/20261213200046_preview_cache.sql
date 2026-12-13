-- Signed Deezer preview links, shared by every visitor until they expire, so a launch-day rush
-- asks Deezer once per song every few minutes instead of once per listen.
create table public.preview_cache (
  deezer_track_id bigint primary key references public.tracks (deezer_id) on delete cascade,
  preview_url text not null,
  expires_at timestamptz not null
);

-- Only the preview edge function, with the secret key, reads and writes this table.
alter table public.preview_cache enable row level security;
