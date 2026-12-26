-- Dec 26, 2026: long sample stories (entries and updates) for the three (Sample) prayer requests, for testing how they look.
-- Delete the (Sample) prayer requests and their entries before launch. No emails are sent.
with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2004-01-01', 'year', 'Where the dream began: after a youth event in a borrowed gym, a picture of a building made for young people to train, compete, and hear the Gospel each week.', 10, 'good', 'progress', 'Coach Ty', 'Memphis', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Looking back, that borrowed gym had no air conditioning, and the kids did not care. They just wanted a place to belong.', date '2004-06-01', 'month', now() - interval '9 days'),
    ('Found the notes from that year today. The first sketch of a Competition Center is on the back of a church bulletin.', null, 'day', now() - interval '8 days'),
    ('A friend who was there that night reminded me what we prayed: “Lord, give these kids a home.” We are still praying it.', null, 'day', now() - interval '3 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2011-03-01', 'month', 'Our first attempt to lease a warehouse fell through when the owner sold the property.', 6, 'hard', 'differently', '', 'South Memphis', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('It felt like a closed door at the time. Looking back, the building would have been far too small.', null, 'day', now() - interval '7 days'),
    ('Learned that the new owner turned it into a storage company. God was protecting us from a building we would have outgrown in a year.', date '2012-01-01', 'year', now() - interval '6 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2019-05-01', 'month', 'A businessman offered to help us search for land, and to look at buildings with us.', 7, 'good', 'answered', 'A local businessman, Coach Ty', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('He has now toured eleven buildings with us. What a gift of time.', null, 'day', now() - interval '5 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-10-05', 'day', 'Toured a possible building today: a closing school with a large gym.', 9, 'good', 'progress', 'Coach Ty, the building manager', 'North Memphis', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('We walked through every hallway with the building manager, measuring rooms and imagining where the arena floor, the classrooms, and the parents’ lounge could go. The gym is bigger than we expected, and the roof was replaced a few years ago, which could save a large amount of money. There are real concerns too: the parking lot needs work, the heating system is old, and the zoning would need to change before a single young person could train there. We left with a long list of questions, but also with a sense that this might be the place God has been preparing. Please pray for wisdom as we gather the answers, for favor with the owners, and for patience while we wait. Pray especially that we would not rush ahead of God, and that if this is not the right building, the door would close clearly and kindly.', null, 'day', now() - interval '30 days'),
    ('The district asked for a written plan for how the building would be used.', null, 'day', now() - interval '25 days'),
    ('Sent the written plan. Thank you for praying over every word.', null, 'day', now() - interval '20 days'),
    ('A board member called with questions about parking and safety. Good questions, and we had answers.', null, 'day', now() - interval '18 days'),
    ('The heating system inspection came back better than expected.', null, 'day', now() - interval '15 days'),
    ('Zoning meeting set for January. Please pray for favor.', null, 'day', now() - interval '12 days'),
    ('Two neighbors came by to say they would love to see young people training there.', null, 'day', now() - interval '9 days'),
    ('The district shared a first draft of an agreement. Our advisors are reading it carefully.', null, 'day', now() - interval '4 days'),
    ('Draft agreement looks fair. Praying for the right timing to sign.', null, 'day', now() - interval '1 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-11-02', 'day', 'A family foundation asked for a tour and a budget for the first year.', 8, 'note', 'progress', 'A family foundation', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Budget sent, with the larger 12-point type so it reads on a phone.', null, 'day', now() - interval '40 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-11-20', 'day', 'Volunteers cleaned out two storage rooms in one Saturday morning.', 5, 'good', 'answered', 'Twelve volunteers', 'North Memphis', true) returning id) select 1 from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-12-01', 'day', 'The city asked us to wait until after the holidays for the zoning review.', 6, 'hard', 'progress', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Waiting is hard, but it gives us time to raise the first-year budget.', null, 'day', now() - interval '10 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-12-10', 'day', 'A church offered its parking lot for events while the school lot is repaired.', 7, 'good', 'answered', 'A neighborhood church', '', true) returning id) select 1 from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-12-15', 'day', 'Please pray for safety and wisdom as contractors give estimates for the roof edges and the parking lot.', 5, 'note', 'progress', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('First estimate received. Lower than we feared.', null, 'day', now() - interval '6 days'),
    ('Second estimate received. Comparing the two this week.', null, 'day', now() - interval '2 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (2, date '2026-12-22', 'day', 'An answer to prayer: a donor offered to match the first $50,000 raised for repairs.', 10, 'good', 'answered', 'A matching donor', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('$12,000 of the match raised in the first two days. Thank you, Shield Team.', null, 'day', now() - interval '1 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (3, date '2015-01-01', 'year', 'The idea of CoreFire Interns: older youth training younger youth, the way I learned it at UCA camps.', 9, 'good', 'progress', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Looking back at those summers at cheer camp, the best teachers were often just a few years older than the campers.', date '1995-01-01', 'year', now() - interval '9 days'),
    ('Wrote the first one-page plan for the internship today.', null, 'day', now() - interval '5 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (3, date '2026-09-15', 'day', 'Three college students asked how they could serve as mentors.', 8, 'good', 'answered', 'Three college students', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('All three finished their background checks.', null, 'day', now() - interval '30 days'),
    ('They met the first group of interns. Great energy in the room.', null, 'day', now() - interval '10 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (3, date '2026-10-30', 'day', 'A grant application for the first season of interns was turned down.', 6, 'hard', 'differently', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('The foundation invited us to apply again next year, with a few changes they suggested.', null, 'day', now() - interval '20 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (3, date '2026-11-25', 'day', 'Two businesses agreed to host interns for job shadowing.', 7, 'good', 'answered', 'Two local businesses', '', true) returning id) select 1 from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (3, date '2026-12-12', 'day', 'Please pray for the last $8,000 needed for the first season.', 8, 'note', 'progress', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('$3,000 given this week by two families.', null, 'day', now() - interval '3 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (4, date '2020-01-01', 'year', 'First conversations with educators about a high school built around training, competition, and character.', 7, 'note', 'progress', '', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Looking back, those early conversations shaped the whole Opportunity School idea.', null, 'day', now() - interval '12 days')) as v(w, c, p, t);

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  values (4, date '2026-12-05', 'day', 'The district agreed to keep talking about a CoreFire high school.', 8, 'good', 'answered', 'District leaders', '', true) returning id)
insert into updates (entry_id, what, chosen_on, chosen_prec, created_at) select e.id, v.w, v.c::date, v.p, v.t from e, (values
    ('Next meeting set for January.', null, 'day', now() - interval '4 days')) as v(w, c, p, t);

select p.id, p.title, (select count(*) from entries e where e.prayer_id = p.id) as entries,
  (select count(*) from updates u join entries e on e.id = u.entry_id where e.prayer_id = p.id) as updates
from prayers p where p.id in (2,3,4) order by p.id;
