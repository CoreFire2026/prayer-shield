-- Dec 28, 2026: new teams (Coach Ty).
insert into teams (grp, name, slug, sort) values
  ('part', 'Pastor Charlie Caswell', 'pastor-charlie-caswell', 6),
  ('loc', 'Nashville', 'nashville', 12)
on conflict (slug) do nothing;
select grp, name from teams where grp in ('loc','part') order by grp, (slug = 'other'), lower(name);
