-- Monday pilot (Dec 25, 2026): mentors with their own link, claims, Solid kept with its date,
-- "new thought" and "ask my mentor" posts, AI-help label, and a parent's OK record.
create table if not exists mentors (
  id serial primary key,
  key text not null unique default encode(gen_random_bytes(18), 'hex'),
  name text not null,
  email text,
  phone text not null default '',
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
alter table bq_threads add column if not exists waiting boolean not null default false;      -- the participant is waiting for a reply
alter table bq_threads add column if not exists claimed_by int references mentors(id) on delete set null;
alter table bq_threads add column if not exists claimed_at timestamptz;
alter table bq_threads add column if not exists solid_at timestamptz;                       -- Solid is earned once and kept
alter table bq_posts add column if not exists mentor_name text not null default '';
alter table bq_posts add column if not exists ai_help boolean not null default false;
alter table bq_posts drop constraint if exists bq_posts_kind_check;
alter table bq_posts add constraint bq_posts_kind_check check (kind in ('answer','comment','reply','thought','question'));
alter table members add column if not exists parent_ok_at timestamptz;
alter table members add column if not exists parent_ok_note text not null default '';
update bq_threads set waiting = true where status = 'pending';
select 'mentors' as t, count(*) from mentors union all select 'bq_threads', count(*) from bq_threads;
