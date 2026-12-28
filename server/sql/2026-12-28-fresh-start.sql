-- Dec 28, 2026: Coach Ty asked to delete his test account so he can sign up like a first-time person.
-- His My Prayers, prayer counts, and settings go with it (he said they do not need to be saved).
delete from members where email = 'tycobb22@gmail.com';
delete from no_email where email = 'tycobb22@gmail.com';
select (select count(*) from members) as members, (select count(*) from my_prayers) as my_prayers,
  (select count(*) from prayers) as prayer_requests, (select count(*) from entries) as entries, (select count(*) from updates) as updates;
