-- Dec 27, 2026: "serve millions of people" becomes "serve a great many people" in "Why we call this a battle" (Coach Ty).
update entries set what = replace(what, 'to grow into an app that can serve millions of people.', 'to grow into an app that can serve a great many people.')
  where what like 'Why we call this a battle%';
select count(*) as changed from entries where what like '%serve a great many people.%';
