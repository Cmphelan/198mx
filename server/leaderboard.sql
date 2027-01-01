-- 198MX friends' leaderboard, for a Supabase project used only by this game.
-- The tables are closed to everyone. The game can only call the functions below,
-- and each one needs the group code. Changing or deleting an entry also needs the
-- secret that only that player's device has. Codes and secrets are stored as hashes.
create schema if not exists mx;
revoke all on schema mx from public, anon, authenticated;

create table if not exists mx.grp (
  code bytea primary key,
  owner text not null,
  out text[] not null default '{}',
  made timestamptz not null default now(),
  used timestamptz not null default now()
);
create table if not exists mx.person (
  code bytea not null references mx.grp on delete cascade,
  id text not null,
  secret bytea not null,
  name text not null,
  primary key (code, id)
);
create table if not exists mx.run (
  code bytea not null,
  id text not null,
  trk text not null,
  ms int not null,
  pts int not null,
  veh text not null,
  style jsonb not null,
  ghost text not null,
  at timestamptz not null default now(),
  primary key (code, trk, id),
  foreign key (code, id) references mx.person on delete cascade
);
alter table mx.grp enable row level security;
alter table mx.person enable row level security;
alter table mx.run enable row level security;

create or replace function mx.h(t text) returns bytea language sql immutable set search_path = '' as
$$ select pg_catalog.sha256(pg_catalog.convert_to('198mx:' || t, 'UTF8')) $$;

-- is this device really that member?
create or replace function mx.ok(p_code text, p_id text, p_secret text) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from mx.person where code = mx.h(p_code) and id = p_id and secret = mx.h(p_secret)) $$;

create or replace function mx.clean(t text) returns text language sql immutable set search_path = '' as
$$ select coalesce(nullif(pg_catalog.btrim(pg_catalog.left(pg_catalog.regexp_replace(coalesce(t, ''), '[<>&"`\\/[:cntrl:]]', '', 'g'), 16)), ''), 'Rider') $$;

create or replace function public.mx_join(p_id text, p_secret text, p_code text, p_new boolean, p_name text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare c bytea := mx.h(p_code); g mx.grp;
begin
  if p_code !~ '^[A-HJ-NP-Z2-9]{10}$' or p_id !~ '^[0-9a-f]{32}$' or p_secret !~ '^[0-9a-f]{32}$' then raise exception 'bad'; end if;
  if p_new then
    -- groups nobody has used for a year go away, and only so many can be made in a day
    delete from mx.grp where used < pg_catalog.now() - interval '1 year';
    if (select pg_catalog.count(*) from mx.grp where made > pg_catalog.now() - interval '1 day') >= 50 then raise exception 'busy'; end if;
    insert into mx.grp (code, owner) values (c, p_id) on conflict do nothing;
  end if;
  select * into g from mx.grp where code = c for update;
  if not found then return 'none'; end if;
  if p_id = any (g.out) then return 'out'; end if;
  if exists (select 1 from mx.person where code = c and id = p_id) then
    if not mx.ok(p_code, p_id, p_secret) then return 'none'; end if;
    update mx.person set name = mx.clean(p_name) where code = c and id = p_id;
    return 'ok';
  end if;
  if (select pg_catalog.count(*) from mx.person where code = c) >= 30 then return 'full'; end if;
  insert into mx.person (code, id, secret, name) values (c, p_id, mx.h(p_secret), mx.clean(p_name));
  return 'ok';
end $$;

create or replace function public.mx_submit(p_id text, p_secret text, p_code text, p_trk text, p_name text, p_ms int, p_pts int, p_ghost text, p_veh text, p_style jsonb)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare c bytea := mx.h(p_code);
begin
  if not mx.ok(p_code, p_id, p_secret) then raise exception 'not in group'; end if;
  if p_trk !~ '^[0-9]-[0-9]{3,4}$' or p_ms is null or p_ms not between 5000 and 200000 or p_pts is null or p_pts not between 0 and 999990
     or p_ghost !~ '^[A-Za-z0-9+/]+=*$' or pg_catalog.length(p_ghost) not between 1000 and 60000
     or p_veh not in ('b250', 'b450', 'atv') or pg_catalog.jsonb_typeof(p_style) <> 'object' or pg_catalog.length(p_style::text) > 600
  then raise exception 'bad'; end if;
  update mx.grp set used = pg_catalog.now() where code = c;
  update mx.person set name = mx.clean(p_name) where code = c and id = p_id;
  insert into mx.run as r (code, id, trk, ms, pts, veh, style, ghost) values (c, p_id, p_trk, p_ms, p_pts, p_veh, p_style, p_ghost)
  on conflict (code, trk, id) do update set
    pts = greatest(r.pts, excluded.pts),
    veh = case when excluded.ms <= r.ms then excluded.veh else r.veh end,
    style = case when excluded.ms <= r.ms then excluded.style else r.style end,
    ghost = case when excluded.ms <= r.ms then excluded.ghost else r.ghost end,
    ms = least(r.ms, excluded.ms), at = pg_catalog.now();
  return 'ok';
end $$;

create or replace function public.mx_board(p_code text, p_trk text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', r.id, 'name', p.name, 'ms', r.ms, 'pts', r.pts) order by r.ms), '[]'::jsonb)
  from mx.run r join mx.person p on p.code = r.code and p.id = r.id where r.code = mx.h(p_code) and r.trk = p_trk
$$;

create or replace function public.mx_ghost(p_code text, p_trk text, p_who text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('ghost', ghost, 'veh', veh, 'style', style) from mx.run where code = mx.h(p_code) and trk = p_trk and id = p_who
$$;

create or replace function public.mx_people(p_id text, p_secret text, p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('own', g.owner = p_id,
    'l', (select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', p.id, 'name', p.name) order by p.name) from mx.person p where p.code = g.code))
  from mx.grp g where g.code = mx.h(p_code) and mx.ok(p_code, p_id, p_secret)
$$;

-- leave and delete your own times, or, for whoever made the group, remove someone for good
create or replace function public.mx_leave(p_id text, p_secret text, p_code text, p_who text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare c bytea := mx.h(p_code); boss boolean;
begin
  if not mx.ok(p_code, p_id, p_secret) then return 'ok'; end if;
  select owner = p_id into boss from mx.grp where code = c;
  if p_who <> p_id then
    if not boss then raise exception 'not yours'; end if;
    update mx.grp set out = pg_catalog.array_append(out, p_who) where code = c and not p_who = any (out);
  end if;
  delete from mx.person where code = c and id = p_who;
  if not exists (select 1 from mx.person where code = c) then delete from mx.grp where code = c;
  elsif p_who = p_id and boss then update mx.grp set owner = (select id from mx.person where code = c order by id limit 1) where code = c; end if;
  return 'ok';
end $$;

revoke all on all functions in schema mx from public, anon, authenticated;
revoke all on function public.mx_join(text, text, text, boolean, text), public.mx_submit(text, text, text, text, text, int, int, text, text, jsonb),
  public.mx_board(text, text), public.mx_ghost(text, text, text), public.mx_people(text, text, text), public.mx_leave(text, text, text, text) from public;
grant execute on function public.mx_join(text, text, text, boolean, text), public.mx_submit(text, text, text, text, text, int, int, text, text, jsonb),
  public.mx_board(text, text), public.mx_ghost(text, text, text), public.mx_people(text, text, text), public.mx_leave(text, text, text, text) to anon;
