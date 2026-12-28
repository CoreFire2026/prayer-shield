-- Dec 28, 2026: a fourth, optional list on the sign-up page: "Vocations" (the eighteen CoreFire vocations, shown alphabetically).
alter table teams drop constraint if exists teams_grp_check;
alter table teams add constraint teams_grp_check check (grp in ('loc','ent','part','voc'));
alter table members add column if not exists voc_team int references teams(id) on delete set null;
alter table personal_sends add column if not exists voc_team int references teams(id) on delete set null;
insert into teams (grp, name, slug, sort) values
  ('voc','Artistic Creation','v-artistic-creation',1), ('voc','Broadcasting','v-broadcasting',2), ('voc','Conflict Resolution','v-conflict-resolution',3),
  ('voc','Construction','v-construction',4), ('voc','Culinary','v-culinary',5), ('voc','Drones','v-drones',6), ('voc','Economics','v-economics',7),
  ('voc','Engineering League','v-engineering-league',8), ('voc','Escape Rooms','v-escape-rooms',9), ('voc','Events','v-events',10),
  ('voc','Facility Engineering','v-facility-engineering',11), ('voc','Fashion Design','v-fashion-design',12),
  ('voc','Health and Catastrophe Certification','v-health-and-catastrophe',13), ('voc','International Diplomacy','v-international-diplomacy',14),
  ('voc','Live Performances','v-live-performances',15), ('voc','Neighborhood Preservation','v-neighborhood-preservation',16),
  ('voc','Public Relations','v-public-relations',17), ('voc','Security and Service','v-security-and-service',18)
on conflict (slug) do nothing;
select count(*) as vocations from teams where grp = 'voc';
