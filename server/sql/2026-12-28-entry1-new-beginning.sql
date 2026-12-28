-- Dec 28, 2026: Coach Ty's wording changes in "Why we call this a battle" (last paragraph).
update entries set what = replace(replace(what,
  'Today, the CoreFire Prayer Shield opens to its first Prayer Partners, and the Bible Questions open with it.',
  'The CoreFire Prayer Shield is now open to its first Prayer Partners, and the Bible Questions are open with it.'),
  'This is the beginning.', 'This is a new beginning.')
  where what like 'Why we call this a battle%';
select count(*) as changed from entries where what like '%This is a new beginning.%' and what like '%is now open to its first Prayer Partners%';
