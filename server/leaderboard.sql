-- 198MX online leaderboard, for a Supabase project used only by this game.
-- Everyone who knows the entry code shares one leaderboard. The code is not in this
-- file or in the game: put it on the marked line below before you run this, and don't
-- save a copy with the code in a public place.
-- The tables are closed to everyone. The game can only call the functions below. Each
-- player's device has its own secret, and the code and the secrets are stored as hashes.
-- Running this again is safe: riders and times stay, and you get a new owner code.
create schema if not exists mx;
revoke all on schema mx from public, anon, authenticated;

-- the earlier version, with a separate code for each group
drop function if exists public.mx_join(text, text, text, boolean, text), public.mx_submit(text, text, text, text, text, int, int, text, text, jsonb),
  public.mx_board(text, text), public.mx_ghost(text, text, text), public.mx_people(text, text, text), public.mx_leave(text, text, text, text);
drop function if exists mx.ok(text, text, text);
drop table if exists mx.run, mx.person, mx.grp;

create table if not exists mx.setting (
  one boolean primary key default true check (one),
  code bytea,
  boss bytea
);
create table if not exists mx.rider (
  id text primary key,
  secret bytea not null,
  name text not null,
  boss boolean not null default false,
  out boolean not null default false,
  at timestamptz not null default now()
);
create table if not exists mx.lap (
  id text not null references mx.rider on delete cascade,
  trk text not null,
  ms int not null,
  veh text not null,
  style jsonb not null,
  ghost text not null,
  at timestamptz not null default now(),
  primary key (trk, id)
);
create table if not exists mx.miss (at timestamptz not null default now());
alter table mx.setting enable row level security;
alter table mx.rider enable row level security;
alter table mx.lap enable row level security;
alter table mx.miss enable row level security;

create or replace function mx.h(t text) returns bytea language sql immutable set search_path = '' as
$$ select pg_catalog.sha256(pg_catalog.convert_to('198mx:' || t, 'UTF8')) $$;

-- big and small letters and spaces don't matter in a code
create or replace function mx.hc(t text) returns bytea language sql immutable set search_path = '' as
$$ select mx.h('code:' || pg_catalog.lower(pg_catalog.regexp_replace(t, '[[:space:]-]', '', 'g'))) $$;

-- is this device really that rider, and still allowed in?
create or replace function mx.ok(p_id text, p_secret text) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from mx.rider where id = p_id and secret = mx.h(p_secret) and not out) $$;

create or replace function mx.boss(p_id text, p_secret text) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from mx.rider where id = p_id and secret = mx.h(p_secret) and boss) $$;

create or replace function mx.clean(t text) returns text language sql immutable set search_path = '' as
$$ select coalesce(nullif(pg_catalog.btrim(pg_catalog.left(pg_catalog.regexp_replace(coalesce(t, ''), '[<>&"`\\/[:cntrl:]]', '', 'g'), 16)), ''), 'Rider') $$;

-- come in with the entry code, or with the owner code to be able to remove people
create or replace function public.mx_enter(p_id text, p_secret text, p_code text, p_name text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare s mx.setting; r mx.rider; c bytea := mx.hc(p_code); own boolean;
begin
  if p_id !~ '^[0-9a-f]{32}$' or p_secret !~ '^[0-9a-f]{32}$' or p_code is null or pg_catalog.length(p_code) > 60 then raise exception 'bad'; end if;
  -- one at a time, and after 60 wrong codes in an hour nobody new gets in for a while, so guessing is hopeless
  select * into s from mx.setting for update;
  if s.code is null then return 'off'; end if;
  delete from mx.miss where at < pg_catalog.now() - interval '1 hour';
  if (select pg_catalog.count(*) from mx.miss) >= 60 then return 'busy'; end if;
  own := c = s.boss;
  if not own and c <> s.code then insert into mx.miss default values; return 'no'; end if;
  select * into r from mx.rider where id = p_id;
  if found then
    if r.secret <> mx.h(p_secret) then return 'no'; end if;
    if r.out and not own then return 'out'; end if;
    update mx.rider set name = mx.clean(p_name), boss = boss or own, out = false where id = p_id;
  else
    if not own and ((select pg_catalog.count(*) from mx.rider where not out) >= 40 or (select pg_catalog.count(*) from mx.rider) >= 400) then return 'full'; end if;
    insert into mx.rider (id, secret, name, boss) values (p_id, mx.h(p_secret), mx.clean(p_name), own);
  end if;
  return case when own or r.boss then 'boss' else 'ok' end;
end $$;

create or replace function public.mx_submit(p_id text, p_secret text, p_trk text, p_name text, p_ms int, p_ghost text, p_veh text, p_style jsonb)
returns text language plpgsql volatile security definer set search_path = '' as $$
begin
  if not mx.ok(p_id, p_secret) then return 'out'; end if;
  if p_trk is null or p_trk !~ '^[0-9]-[0-9]{3,4}$' or p_ms is null or p_ms not between 5000 and 200000
     or p_ghost is null or p_ghost !~ '^[A-Za-z0-9+/]+=*$' or pg_catalog.length(p_ghost) not between 1000 and 60000
     or p_veh is null or p_veh not in ('b250', 'b450', 'atv') or p_style is null or pg_catalog.jsonb_typeof(p_style) <> 'object' or pg_catalog.length(p_style::text) > 600
  then raise exception 'bad'; end if;
  -- a rider has no use for more than a few tracks at once; only this week and last week are kept
  delete from mx.lap where at < pg_catalog.now() - interval '15 days';
  if (select pg_catalog.count(*) from mx.lap where id = p_id) >= 40 and not exists (select 1 from mx.lap where id = p_id and trk = p_trk) then raise exception 'bad'; end if;
  update mx.rider set name = mx.clean(p_name) where id = p_id;
  insert into mx.lap as l (id, trk, ms, veh, style, ghost) values (p_id, p_trk, p_ms, p_veh, p_style, p_ghost)
  on conflict (trk, id) do update set ms = excluded.ms, veh = excluded.veh, style = excluded.style, ghost = excluded.ghost, at = pg_catalog.now()
    where excluded.ms <= l.ms;
  return 'ok';
end $$;

-- null means: you are not in
create or replace function public.mx_board(p_id text, p_secret text, p_trk text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('boss', mx.boss(p_id, p_secret), 'l', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', r.id, 'name', r.name, 'ms', l.ms) order by l.ms), '[]'::jsonb)
    from mx.lap l join mx.rider r on r.id = l.id where l.trk = p_trk and not r.out))
  where mx.ok(p_id, p_secret)
$$;

create or replace function public.mx_ghost(p_id text, p_secret text, p_trk text, p_who text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('ghost', l.ghost, 'veh', l.veh, 'style', l.style) from mx.lap l join mx.rider r on r.id = l.id
  where l.trk = p_trk and l.id = p_who and not r.out and mx.ok(p_id, p_secret)
$$;

-- leave, and delete your own times
create or replace function public.mx_leave(p_id text, p_secret text)
returns text language plpgsql volatile security definer set search_path = '' as $$
begin
  if mx.ok(p_id, p_secret) then delete from mx.rider where id = p_id; end if;
  return 'ok';
end $$;

-- only for the owner: everyone who is in or was removed
create or replace function public.mx_riders(p_id text, p_secret text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', id, 'name', name, 'boss', boss, 'out', out) order by out, at desc) from mx.rider where mx.boss(p_id, p_secret)
$$;

-- only for the owner: remove a rider and their times, or let them back in
create or replace function public.mx_kick(p_id text, p_secret text, p_who text, p_out boolean)
returns text language plpgsql volatile security definer set search_path = '' as $$
begin
  if not mx.boss(p_id, p_secret) then raise exception 'not yours'; end if;
  if p_out is null or p_who = p_id then raise exception 'bad'; end if;
  update mx.rider set out = p_out, boss = false where id = p_who;
  if p_out then delete from mx.lap where id = p_who; end if;
  return 'ok';
end $$;

-- only for the owner: a new entry code. Everyone who is already in stays in
create or replace function public.mx_code(p_id text, p_secret text, p_code text)
returns text language plpgsql volatile security definer set search_path = '' as $$
begin
  if not mx.boss(p_id, p_secret) then raise exception 'not yours'; end if;
  if p_code is null or pg_catalog.length(pg_catalog.regexp_replace(p_code, '[[:space:]-]', '', 'g')) not between 8 and 40 then return 'short'; end if;
  update mx.setting set code = mx.hc(p_code);
  return 'ok';
end $$;

revoke all on all functions in schema mx from public, anon, authenticated;
revoke all on function public.mx_enter(text, text, text, text), public.mx_submit(text, text, text, text, int, text, text, jsonb), public.mx_board(text, text, text),
  public.mx_ghost(text, text, text, text), public.mx_leave(text, text), public.mx_riders(text, text), public.mx_kick(text, text, text, boolean), public.mx_code(text, text, text) from public, anon, authenticated;
grant execute on function public.mx_enter(text, text, text, text), public.mx_submit(text, text, text, text, int, text, text, jsonb), public.mx_board(text, text, text),
  public.mx_ghost(text, text, text, text), public.mx_leave(text, text), public.mx_riders(text, text), public.mx_kick(text, text, text, boolean), public.mx_code(text, text, text) to anon;

-- the entry code goes between the quotes on the next line. The result shows your owner code: keep it to yourself
with c as (select nullif('PUT-THE-ENTRY-CODE-HERE', 'PUT-THE-' || 'ENTRY-CODE-HERE') as entry, 'OWNER' || pg_catalog.upper(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 12)) as owner),
  s as (insert into mx.setting (code, boss) select mx.hc(entry), mx.hc(owner) from c on conflict (one) do update set code = coalesce(excluded.code, mx.setting.code), boss = excluded.boss returning code)
select c.owner as "Your owner code", case when s.code is null then 'No entry code yet. Put it in the file and run it again' else 'Ready' end as "Status" from c, s;
