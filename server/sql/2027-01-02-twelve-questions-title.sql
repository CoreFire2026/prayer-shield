-- Coach Ty, January 2, 2027: the first prayer request is now about the Bible Questions only.
-- New title and new words for part 3, changed on the page with no email. The entries and updates stay as they are.
update prayers
   set title = 'The 12 Bible Questions',
       request = 'Lord, bring us the people You have prepared to walk with young people as they learn what Your Word teaches: mentors who will write caring, thoughtful replies to their answers, and men and women who will help in other ways. Give them time, wisdom, and a love for young people, and let the 12 Bible Questions be ready for the ministries and missionaries who will use them.'
 where title = 'Bible Questions & CoreFire Prayer App';
select id, title, left(request, 60) as request_start from prayers order by id;
