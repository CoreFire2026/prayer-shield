-- First test of the automatic database step: read-only counts.
select (select count(*) from members) as members, (select count(*) from prayers) as prayers, (select count(*) from bq_posts) as bible_answers;
