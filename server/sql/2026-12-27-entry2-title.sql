-- Dec 27, 2026: Coach Ty chose a new title for the second entry of Prayer Request No. 1.
update entries set what = '12 Questions: What the Bible Teaches' || substr(what, length('The protection of prayer') + 1)
  where what like 'The protection of prayer' || E'\n\n%';
select count(*) as renamed from entries where what like '12 Questions: What the Bible Teaches%';
