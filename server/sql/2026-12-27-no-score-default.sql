-- Dec 27, 2026: importance 1 now shows as a dash ("no score needed"), and new prayer requests and entries start there.
alter table prayers alter column imp set default 1;
alter table entries alter column imp set default 1;
alter table my_prayers alter column imp set default 1;
alter table my_entries alter column imp set default 1;
select 'ok' as done;
