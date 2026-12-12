-- Dark, low-chroma tint taken from each cover; it only colors the album page header.
alter table public.albums add column era_color text not null default '#2b2b2d'
  check (era_color ~ '^#[0-9a-f]{6}$');
