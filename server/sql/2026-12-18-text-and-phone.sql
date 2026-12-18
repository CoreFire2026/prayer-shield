-- People Coach Ty texts can join before he knows their email; a phone number can be saved for later texting.
alter table members alter column email drop not null;
alter table members add column if not exists phone text not null default '';
alter table personal_sends alter column email drop not null;
alter table personal_sends add column if not exists phone text not null default '';
alter table personal_sends add column if not exists via text not null default 'email';   -- 'email' or 'text'
select table_name, column_name, is_nullable from information_schema.columns
 where table_schema = 'public' and ((table_name in ('members', 'personal_sends') and column_name in ('email', 'phone', 'via')));
