-- Admin-chosen Top 5 prayer requests (spot 1 to 5; empty = not in the Top 5).
alter table prayers add column if not exists top_spot smallint check (top_spot between 1 and 5);
create unique index if not exists prayers_top_spot_one on prayers (top_spot) where top_spot is not null;
select 'top_spot ready' as result;
