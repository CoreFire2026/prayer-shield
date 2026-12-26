-- Dec 26, 2026: prayer request titles, labels on each entry, dated Updates inside entries,
-- chosen dates by day, month or year, and new prayers sent as part of an existing story.
alter table prayers add column if not exists title text not null default '';
alter table prayers add column if not exists req_entry_id int references entries(id) on delete set null;   -- the entry holding part 3 of the newest prayer
alter table prayers add column if not exists req_update_id int;                                            -- or the update holding it
alter table entries add column if not exists date_prec text not null default 'day';
alter table entries drop constraint if exists entries_date_prec_check;
alter table entries add constraint entries_date_prec_check check (date_prec in ('day','month','year'));

alter table my_prayers add column if not exists title text not null default '';
alter table my_entries add column if not exists date_prec text not null default 'day';
alter table my_entries drop constraint if exists my_entries_date_prec_check;
alter table my_entries add constraint my_entries_date_prec_check check (date_prec in ('day','month','year'));
alter table my_entries add column if not exists who text not null default '';
alter table my_entries add column if not exists place text not null default '';

-- Updates: dated additions inside an entry (Coach Ty's entries or a Prayer Partner's own).
create table if not exists updates (
  id serial primary key,
  entry_id int references entries(id) on delete cascade,
  my_entry_id int references my_entries(id) on delete cascade,
  what text not null,
  chosen_on date,                                   -- a date chosen for something from the past (empty = today's automatic date)
  chosen_prec text not null default 'day' check (chosen_prec in ('day','month','year')),
  created_at timestamptz not null default now(),
  check ((entry_id is null) <> (my_entry_id is null))
);
create index if not exists updates_entry on updates(entry_id);
create index if not exists updates_my_entry on updates(my_entry_id);
alter table updates enable row level security;

-- A new prayer sent as part of an existing prayer request (null words = the same prayer sent again).
alter table prayer_sends add column if not exists thanks text;
alter table prayer_sends add column if not exists protection text;
alter table prayer_sends add column if not exists request text;
alter table prayer_sends add column if not exists verse text;
alter table prayer_sends add column if not exists add_to_entry int references entries(id) on delete set null;  -- empty = start a new entry
alter table prayer_sends add column if not exists entry_label text;

-- Titles for the prayer requests already in the app.
update prayers set title = 'Testing the Prayer Network' where id = 1 and title = '';
update prayers set title = '(Sample) A Home for the Next Competition Center' where id = 2 and title = '';
update prayers set title = '(Sample) Funding and Mentors for CoreFire Interns' where id = 3 and title = '';
update prayers set title = '(Sample) A CoreFire High School' where id = 4 and title = '';

select id, title from prayers order by id;
