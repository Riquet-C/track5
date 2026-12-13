-- A visitor without a session (sign-in blocked or still pending) must get empty results, not a
-- permission error that breaks the page. No policy targets anon, so these grants return zero rows.
grant select on public.ratings, public.challenge_rankings to anon;
