-- Dec 30, 2026: Coach Ty renamed the partner team so it does not use the Chick-fil-A name; its link changes too.
update teams set name = 'Mr. House, Mr. Gibbs, & Mid-South Team', slug = 'mid-south-team' where slug = 'chick-fil-a-mid-south';
select name, slug from teams where grp = 'part' order by lower(name);
