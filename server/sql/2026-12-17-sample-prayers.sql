-- Three SAMPLE prayer requests with entries, placed in the Top 5, for Coach Ty to test.
-- No emails are sent: they are saved as already sent, with their summaries marked done.
-- Each request starts with "(Sample)" so they are easy to find and delete later.
update prayers set top_spot = null where top_spot in (1, 2, 3);
with p as (
  insert into prayers (thanks, protection, request, verse, imp, status, send_at, sent_at, last_sent_at, summary1_sent, summary2_sent, top_spot) values
  ('Heavenly Father, thank You for each Prayer Partner on the Shield Team. Thank You for their faithfulness, and for standing with CoreFire.',
   'We ask for Your protection over this work, over the young people it will train, and over everyone who serves.',
   '(Sample) Lead us to the right building for the next CoreFire Competition Center.', 'Proverbs 16:9', 9, 'progress',
   now() - interval '3 days', now() - interval '3 days', now() - interval '3 days', true, true, 1),
  ('Heavenly Father, thank You for each Prayer Partner on the Shield Team. Thank You for their faithfulness, and for standing with CoreFire.',
   'We ask for Your protection over this work, over the young people it will train, and over everyone who serves.',
   '(Sample) Provide the funding and mentors for the first season of CoreFire Interns.', 'Philippians 4:19', 8, 'progress',
   now() - interval '2 days', now() - interval '2 days', now() - interval '2 days', true, true, 2),
  ('Heavenly Father, thank You for each Prayer Partner on the Shield Team. Thank You for their faithfulness, and for standing with CoreFire.',
   'We ask for Your protection over this work, over the young people it will train, and over everyone who serves.',
   '(Sample) Give favor in our meeting with the school district about a CoreFire high school.', 'Nehemiah 2:8', 7, 'answered',
   now() - interval '1 day', now() - interval '1 day', now() - interval '1 day', true, true, 3)
  returning id, top_spot
)
insert into entries (prayer_id, happened_on, what, imp, kind, status, who, place, share)
select p.id, e.d::date, e.what, e.imp, e.kind, e.status, e.who, e.place, e.share from p join (values
  (1, '2026-10-05', 'Toured three empty buildings. One former warehouse has the space for the eighteen vocations.', 6, 'note', 'same', 'Coach Ty and two advisors', 'Memphis', true),
  (1, '2026-11-12', 'The owner of the warehouse is open to a long-term lease and wants to hear more about CoreFire.', 8, 'good', 'same', 'Building owner', 'Memphis', true),
  (1, '2026-12-08', 'A zoning question came up that could slow things down. Pray for a quick, clear answer.', 7, 'hard', 'progress', '', 'City zoning office', true),
  (2, '2026-11-02', 'Two local business leaders asked to learn more about sponsoring an Intern.', 7, 'good', 'same', '', '', true),
  (2, '2026-12-01', 'Giving Tuesday letters went out to friends of CoreFire.', 6, 'note', 'same', '', '', true),
  (2, '2026-12-14', 'A private note only Coach Ty can see: follow up with a possible mentor next week.', 5, 'note', 'same', '', '', false),
  (3, '2026-11-20', 'First meeting set with district leaders.', 6, 'note', 'same', 'District leaders', '', true),
  (3, '2026-12-16', 'The district agreed to move forward on the next step. Thank You, Lord!', 9, 'good', 'answered', 'District leaders', '', true)
) as e(spot, d, what, imp, kind, status, who, place, share) on e.spot = p.top_spot;
select id, top_spot, request, (select count(*) from entries x where x.prayer_id = prayers.id) as entries from prayers order by id;
