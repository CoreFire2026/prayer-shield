-- Dec 28, 2026: Coach Ty asked to delete his test Bible Questions answers, to start fresh.
delete from bq_threads;   -- posts are removed with their thread
select (select count(*) from bq_threads) as threads, (select count(*) from bq_posts) as posts;
