-- Dec 27, 2026: a "See the 12 Bible Questions" button at the end of the entry "The protection of prayer",
-- and shorter directions in its "How you can help" update.
update entries set what = what || E'\n\n[[Bible Questions]]'
  where what like 'The protection of prayer%' and what not like '%[[Bible Questions]]%';
update updates set what = 'How you can help: tap “See the 12 Bible Questions” above, try the questions, and tap “Send comment” on any question to share your suggestions with Coach Ty. Your suggestions help shape the questions young people will answer.'
  where what like 'How you can help:%' and entry_id = (select id from entries where what like 'The protection of prayer%' limit 1);
select count(*) as entries_with_button from entries where what like '%[[Bible Questions]]%';
