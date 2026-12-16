-- CoreFire Prayer Shield: database setup
-- Paste this whole file into the Supabase SQL Editor and press Run, one time.

create extension if not exists pgcrypto;

create table if not exists teams (
  id serial primary key,
  grp text not null check (grp in ('loc','ent','part')),   -- location, entertainment, partner
  name text not null,
  slug text not null unique,
  sort int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  key text not null unique default encode(gen_random_bytes(18), 'hex'),  -- the personal key in each member's link
  name text not null,
  email text not null unique,
  loc_team int references teams(id) on delete set null,
  ent_team int references teams(id) on delete set null,
  part_team int references teams(id) on delete set null,
  joined_via text,
  joined_at timestamptz not null default now(),
  left_at timestamptz
);

create table if not exists prayers (
  id serial primary key,
  thanks text not null default '',        -- part 1: thanks to the Prayer Partners
  protection text not null default '',    -- part 2: protection against the dark side
  request text not null,                  -- part 3: the specific request (the only part shown in lists)
  verse text not null default '',
  imp int not null default 5 check (imp between 1 and 10),   -- importance, set by Coach Ty
  rank_log jsonb not null default '[]',   -- earlier importance numbers, with dates
  status text not null default 'progress' check (status in ('','answered','progress','differently')),  -- starting label
  send_at timestamptz not null default now(),
  sent_at timestamptz,
  summary1_sent boolean not null default false,
  summary2_sent boolean not null default false,
  round int not null default 1,           -- how many times the prayer has been sent
  last_sent_at timestamptz,               -- the most recent sending (lists use this, so a re-sent prayer rises)
  created_at timestamptz not null default now()
);

-- "Send this prayer again": each later sending of the same prayer request (the first sending is on prayers).
create table if not exists prayer_sends (
  id serial primary key,
  prayer_id int not null references prayers(id) on delete cascade,
  round int not null,
  send_at timestamptz not null default now(),
  sent_at timestamptz,
  summary1_sent boolean not null default false,
  summary2_sent boolean not null default false,
  unique (prayer_id, round)
);

-- Entries: the story of each prayer. Each entry is a Moment in Time.
create table if not exists entries (
  id serial primary key,
  prayer_id int not null references prayers(id) on delete cascade,
  happened_on date not null,
  what text not null,
  imp int not null default 5 check (imp between 1 and 10),
  rank_log jsonb not null default '[]',
  kind text not null default 'note' check (kind in ('good','note','hard')),
  status text not null default 'same' check (status in ('same','','answered','progress','differently')),  -- label after this entry
  who text not null default '',
  place text not null default '',
  value text not null default '',
  share boolean not null default true,    -- false = only Coach Ty sees it
  created_at timestamptz not null default now()
);

create table if not exists opens (
  prayer_id int not null references prayers(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  round int not null default 1,           -- which sending of the prayer this opening counts for
  opened_at timestamptz not null default now(),
  primary key (prayer_id, member_id, round)
);

create table if not exists admin_sessions (
  token text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists admin_attempts (
  at timestamptz not null default now(),
  ok boolean not null
);

create table if not exists email_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  kind text not null,
  recipients int not null,
  subject text not null,
  ok boolean not null,
  detail text not null default ''
);

create index if not exists opens_member on opens(member_id);
create index if not exists entries_prayer on entries(prayer_id);
create index if not exists members_active on members(left_at);

-- Keep everything private: the website never reads these tables directly.
-- Only the app's own server function (which uses the database connection) can.
alter table teams enable row level security;
alter table members enable row level security;
alter table prayers enable row level security;
alter table prayer_sends enable row level security;
alter table entries enable row level security;
alter table opens enable row level security;
alter table admin_sessions enable row level security;
alter table admin_attempts enable row level security;
alter table email_log enable row level security;

-- Teams on day one
insert into teams (grp, name, slug, sort) values
  ('loc','Memphis','memphis',1),
  ('loc','Dallas','dallas',2),
  ('loc','St. Louis','st-louis',3),
  ('loc','Southaven','southaven',4),
  ('loc','Philadelphia','philadelphia',5),
  ('loc','Milwaukee','milwaukee',6),
  ('loc','Budapest','budapest',7),
  ('loc','Other / Not listed','other',999),
  ('ent','Documentary Team','documentary-team',1),
  ('ent','Trilith Studio','trilith-studio',2),
  ('ent','Movie Team','movie-team',3),
  ('ent','Graphic Novel','graphic-novel',4),
  ('ent','Robb Rokk, DeSoto Arts Institute','robb-rokk-desoto-arts-institute',5),
  ('part','Jason Long, Innovative Solutions','jason-long-innovative-solutions',1),
  ('part','Barry Yoakum, archimania','barry-yoakum-archimania',2)
on conflict (slug) do nothing;

-- Bible Questions: one conversation per person per question (question numbers 0 to 11).
create table if not exists bq_threads (
  id serial primary key,
  member_id uuid not null references members(id) on delete cascade,
  qi int not null check (qi between 0 and 11),
  status text not null default 'respond' check (status in ('respond','pending','research','solid')),
  updated_at timestamptz not null default now(),
  unique (member_id, qi)
);
create table if not exists bq_posts (
  id serial primary key,
  thread_id int not null references bq_threads(id) on delete cascade,
  who text not null check (who in ('youth','mentor')),
  kind text not null default 'answer' check (kind in ('answer','comment','reply')),
  text text not null,
  verse_ref text not null default '',
  verse_text text not null default '',
  status text not null default '',          -- for mentor replies: the button after the reply
  created_at timestamptz not null default now()
);
create index if not exists bq_posts_thread on bq_posts(thread_id);
alter table bq_threads enable row level security;
alter table bq_posts enable row level security;

-- My Prayers: each Prayer Partner's own prayer requests and their stories.
-- Not shown to other Prayer Partners. During testing, Coach Ty can read them (the page says so).
create table if not exists my_prayers (
  id serial primary key,
  member_id uuid not null references members(id) on delete cascade,
  request text not null,
  imp int not null default 5 check (imp between 1 and 10),
  rank_log jsonb not null default '[]',
  status text not null default 'progress' check (status in ('','answered','progress','differently')),
  created_at timestamptz not null default now()
);
create table if not exists my_entries (
  id serial primary key,
  my_prayer_id int not null references my_prayers(id) on delete cascade,
  happened_on date not null,
  what text not null,
  imp int not null default 5 check (imp between 1 and 10),
  rank_log jsonb not null default '[]',
  kind text not null default 'note' check (kind in ('good','note','hard')),
  status text not null default 'same' check (status in ('same','','answered','progress','differently')),
  created_at timestamptz not null default now()
);
create index if not exists my_prayers_member on my_prayers(member_id);
create index if not exists my_entries_prayer on my_entries(my_prayer_id);
alter table my_prayers enable row level security;
alter table my_entries enable row level security;

-- Feedback about Prayer Shield from Prayer Partners.
create table if not exists feedback (
  id serial primary key,
  member_id uuid not null references members(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
alter table feedback enable row level security;

-- Added December 16, 2026: admin-chosen Top 5 prayer requests.
alter table prayers add column if not exists top_spot smallint check (top_spot between 1 and 5);
create unique index if not exists prayers_top_spot_one on prayers (top_spot) where top_spot is not null;
