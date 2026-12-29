-- Dec 29, 2026: new Partner team (Coach Ty).
insert into teams (grp, name, slug, sort) values ('part', 'Mr. House, Mr. Gibbs & Chick-fil-A Mid-South', 'chick-fil-a-mid-south', 7)
on conflict (slug) do nothing;
select name from teams where grp = 'part' order by lower(name);
