-- Lets Coach Ty change the words of the email for each prayer and each "send again".
-- Empty means the usual words are used.
alter table prayers add column if not exists email_subject text not null default '';
alter table prayers add column if not exists email_text text not null default '';
alter table prayer_sends add column if not exists email_subject text not null default '';
alter table prayer_sends add column if not exists email_text text not null default '';
select table_name, column_name from information_schema.columns
 where table_schema = 'public' and column_name in ('email_subject', 'email_text') order by 1, 2;
