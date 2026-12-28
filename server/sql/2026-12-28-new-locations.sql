-- Dec 28, 2026: new Location teams (Coach Ty).
insert into teams (grp, name, slug, sort) values
  ('loc', 'Miami', 'miami', 8),
  ('loc', 'Los Angeles', 'los-angeles', 9),
  ('loc', 'San Antonio', 'san-antonio', 10),
  ('loc', 'Jackson, MS', 'jackson-ms', 11)
on conflict (slug) do nothing;
select name, sort from teams where grp = 'loc' order by sort;
