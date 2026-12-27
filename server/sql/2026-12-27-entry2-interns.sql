-- Dec 27, 2026: "trained by CoreFire's young people" becomes "trained by CoreFire's Interns" (Coach Ty).
update entries set what = replace(what, 'trained by CoreFire’s young people.', 'trained by CoreFire’s Interns.')
  where what like '12 Questions: What the Bible Teaches%';
select count(*) as changed from entries where what like '%trained by CoreFire’s Interns.%';
