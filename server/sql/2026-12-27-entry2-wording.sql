-- Dec 27, 2026: Coach Ty's wording change in "12 Questions: What the Bible Teaches" (first paragraph, second sentence).
update entries set what = replace(what,
  'Over four decades the work has grown: three CoreFire facilities, more than 40,000 participants, youth-led training trusted by professionals from FedEx, Nike, and United Way, and a plan to open Competition Centers and Opportunity Schools in cities across the country.',
  'Over four decades the work has grown to three CoreFire facilities and more than 40,000 participants, trained by CoreFire’s young people.')
  where what like '12 Questions: What the Bible Teaches%';
select count(*) as changed from entries where what like '%trained by CoreFire’s young people.%';
