-- Send a prayer to one person. If they are not yet a Prayer Partner, the prayer is also their invitation:
-- tapping the button opens the prayer, counts as praying it, and adds them to the Shield Team.
create table if not exists personal_sends (
  id serial primary key,
  key text not null unique default encode(gen_random_bytes(18), 'hex'),   -- the key in this email's link
  prayer_id int not null references prayers(id) on delete cascade,
  invite boolean not null default false,          -- true = the person was not a Prayer Partner when it was sent
  name text not null,
  email text not null,
  loc_team int references teams(id) on delete set null,
  ent_team int references teams(id) on delete set null,
  part_team int references teams(id) on delete set null,
  member_id uuid references members(id) on delete set null,
  joined_here boolean not null default false,     -- this prayer brought them onto the Shield Team
  email_subject text not null default '',
  email_text text not null default '',
  sent_at timestamptz,
  opened_at timestamptz,                          -- first tap: counts as praying it
  reminded_at timestamptz,                        -- the one gentle reminder (invitations only)
  created_at timestamptz not null default now()
);
create index if not exists personal_sends_email on personal_sends (email);
create index if not exists personal_sends_prayer on personal_sends (prayer_id);

-- People who said "no more emails" from an invitation, before ever joining.
create table if not exists no_email (
  email text primary key,
  at timestamptz not null default now(),
  why text not null default ''
);
select table_name from information_schema.tables where table_schema = 'public' and table_name in ('personal_sends', 'no_email');
