-- Football Monitor schema.
-- Football data (teams, matches, standings, scorers, news, match events) is written only by the
-- sync-football Edge Function with the service role key. Browsers can read it but not change it.
-- Fans write only their own profile, chat messages and predictions.

-- Remove the tables from the old demo schema (server/supabase_schema.sql).
drop table if exists public.live_events, public.fan_chats, public.match_polls, public.players, public.stadiums, public.matches cascade;

create table public.teams (
  id integer primary key,               -- football-data.org team id
  competition_code text not null,       -- 'PL' or 'PD'
  name text not null,
  short_name text not null,
  tla text not null,
  crest text,
  venue text,
  lat double precision,
  lng double precision,
  updated_at timestamptz not null default now()
);

create table public.matches (
  id integer primary key,               -- football-data.org match id
  competition_code text not null,
  season integer not null,              -- start year of the season, e.g. 2026
  matchday integer,
  utc_date timestamptz not null,
  status text not null,                 -- SCHEDULED, TIMED, IN_PLAY, PAUSED, FINISHED, POSTPONED, SUSPENDED, CANCELLED
  minute integer,
  home_team_id integer not null references public.teams (id),
  away_team_id integer not null references public.teams (id),
  home_score integer,
  away_score integer,
  updated_at timestamptz not null default now()
);
create index matches_utc_date_idx on public.matches (utc_date);
create index matches_competition_idx on public.matches (competition_code, utc_date);

create table public.match_events (
  id bigint generated always as identity primary key,
  match_id integer not null references public.matches (id) on delete cascade,
  type text not null check (type in ('KICK_OFF', 'GOAL', 'HALF_TIME', 'FULL_TIME')),
  team_id integer references public.teams (id),   -- scoring team for GOAL, null otherwise
  home_score integer,
  away_score integer,
  created_at timestamptz not null default now()
);
create index match_events_created_at_idx on public.match_events (created_at desc);

create table public.standings (
  competition_code text not null,
  team_id integer not null references public.teams (id),
  position integer not null,
  played integer not null,
  won integer not null,
  draw integer not null,
  lost integer not null,
  points integer not null,
  goals_for integer not null,
  goals_against integer not null,
  goal_difference integer not null,
  form text,                            -- e.g. 'W,D,L,W,W' (may be null on the free plan)
  updated_at timestamptz not null default now(),
  primary key (competition_code, team_id)
);

create table public.scorers (
  competition_code text not null,
  player_id integer not null,
  player_name text not null,
  nationality text,
  team_id integer not null references public.teams (id),
  goals integer not null,
  assists integer,
  penalties integer,
  played_matches integer,
  updated_at timestamptz not null default now(),
  primary key (competition_code, player_id)
);

create table public.news (
  link text primary key,
  title text not null,
  source text not null,
  published_at timestamptz not null
);
create index news_published_at_idx on public.news (published_at desc);

-- Fans --------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  favorite_team_id integer references public.teams (id),
  created_at timestamptz not null default now()
);

-- Create a profile for every new user from the username given at sign-up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', 'fan_' || left(new.id::text, 8)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.chat_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index chat_messages_created_at_idx on public.chat_messages (created_at desc);

create table public.predictions (
  match_id integer not null references public.matches (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  pick text not null check (pick in ('HOME', 'DRAW', 'AWAY')),
  created_at timestamptz not null default now(),
  primary key (match_id, user_id)
);

-- True while a match can still be predicted.
create function public.match_is_open(p_match_id integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.matches m
    where m.id = p_match_id and m.status in ('SCHEDULED', 'TIMED') and m.utc_date > now()
  );
$$;

create view public.prediction_totals with (security_invoker = true) as
select
  match_id,
  count(*) filter (where pick = 'HOME')::int as home,
  count(*) filter (where pick = 'DRAW')::int as draw,
  count(*) filter (where pick = 'AWAY')::int as away
from public.predictions
group by match_id;

-- 3 points for each correct prediction of a finished match.
create view public.prediction_leaderboard with (security_invoker = true) as
select
  p.user_id,
  pr.username,
  count(*)::int as predictions,
  count(*) filter (
    where (p.pick = 'HOME' and m.home_score > m.away_score)
       or (p.pick = 'DRAW' and m.home_score = m.away_score)
       or (p.pick = 'AWAY' and m.home_score < m.away_score)
  )::int as correct,
  (3 * count(*) filter (
    where (p.pick = 'HOME' and m.home_score > m.away_score)
       or (p.pick = 'DRAW' and m.home_score = m.away_score)
       or (p.pick = 'AWAY' and m.home_score < m.away_score)
  ))::int as points
from public.predictions p
join public.matches m on m.id = p.match_id and m.status = 'FINISHED'
join public.profiles pr on pr.id = p.user_id
group by p.user_id, pr.username;

-- Row level security ---------------------------------------------------------

alter table public.teams enable row level security;
alter table public.matches enable row level security;
alter table public.match_events enable row level security;
alter table public.standings enable row level security;
alter table public.scorers enable row level security;
alter table public.news enable row level security;
alter table public.profiles enable row level security;
alter table public.chat_messages enable row level security;
alter table public.predictions enable row level security;

create policy "Anyone can read teams" on public.teams for select using (true);
create policy "Anyone can read matches" on public.matches for select using (true);
create policy "Anyone can read match events" on public.match_events for select using (true);
create policy "Anyone can read standings" on public.standings for select using (true);
create policy "Anyone can read scorers" on public.scorers for select using (true);
create policy "Anyone can read news" on public.news for select using (true);

create policy "Anyone can read profiles" on public.profiles for select using (true);
create policy "Users update their own profile" on public.profiles for update
  to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Anyone can read chat" on public.chat_messages for select using (true);
create policy "Signed-in users post as themselves" on public.chat_messages for insert
  to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete their own messages" on public.chat_messages for delete
  to authenticated using ((select auth.uid()) = user_id);

create policy "Anyone can read predictions" on public.predictions for select using (true);
create policy "Users predict open matches" on public.predictions for insert
  to authenticated with check ((select auth.uid()) = user_id and public.match_is_open(match_id));
create policy "Users change predictions on open matches" on public.predictions for update
  to authenticated using ((select auth.uid()) = user_id and public.match_is_open(match_id))
  with check ((select auth.uid()) = user_id and public.match_is_open(match_id));

-- Realtime -------------------------------------------------------------------

alter publication supabase_realtime add table public.matches, public.match_events, public.chat_messages, public.predictions;
