-- Dec 30, 2026: Coach Ty's team changes. "Entertainment team" is now called "Project team" on the pages (the group stays 'ent').
insert into teams (grp, name, slug, sort) values
  ('ent', 'Biblical Questions', 'biblical-questions', 20),
  ('ent', 'Ian Max Eyre Films', 'ian-max-eyre-films', 21),
  ('ent', 'Marshonn Calvin Films', 'marshonn-calvin-films', 22),
  ('part', 'Bob Macauley & Jim Duff', 'bob-macauley-jim-duff', 8)
on conflict (slug) do nothing;
update teams set name = 'Pastor Caswell, Tiara Caswell & Legends org' where slug = 'pastor-charlie-caswell';
select grp, name from teams where grp in ('ent','part') order by grp, (slug = 'other'), lower(name);
