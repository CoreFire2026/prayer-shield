-- Dec 27, 2026: Coach Ty asked to delete the test and sample prayer requests (with their entries, updates, sendings,

-- and prayer counts) and to add Prayer Request No. 1, approved in “Prayer requests info for Claude v6.”

-- My Prayers, members, and Bible Questions are not touched. No email is sent: the prayer is marked as sent without emailing.

begin;

delete from prayers where id in (1, 2, 3, 4);

create temp table ids (k text primary key, id int) on commit drop;

with p as (insert into prayers (title, thanks, protection, request, verse, email_subject, email_text, imp, top_spot, send_at, sent_at, last_sent_at)
  values ('Bible Questions & CoreFire Prayer App', 'Heavenly Father, thank You for each Prayer Partner on the Shield Team. Thank You for their faithfulness, and for standing with CoreFire.', 'Lord, this is a spiritual battle. When young people learn what Your Word says about getting to heaven, the enemy fights back. Be our shield. Guard each young person, mentor, and Intern, and let Your truth win the ground.', 'Lord, through the Bible Questions, young people in many cities, and one day many nations, will have the chance to learn what Your Word teaches about getting to heaven. Bring us the people You have prepared, men and women trained in Your Word, to help shape and confirm these first 12 questions. And give wisdom to each Prayer Partner who tries the questions and shares a suggestion.', '“We are not fighting against human enemies. Instead, we are fighting against the rulers and the powerful spirits that have authority over this dark world. We are fighting against the evil spirits who live in the heavens.” Ephesians 6:12 (EasyEnglish Bible)', 'The battle for the next generation', 'Our first prayer request is the most important one we have: the Bible Questions, and the app that will carry them to young people in many cities. Tap the button to read the prayer and the story so far. And please try the 12 Bible Questions yourself. Your suggestions are part of the answer to this prayer.', 10, 1, now(), now(), now()) returning id)
insert into ids select 'p', id from p;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2026-12-28', 'day', 'Why we call this a battle

On June 6, 1944, more than 150,000 Allied soldiers crossed the English Channel and landed on the beaches of Normandy. D-Day became a turning point in the war. It was won by courage on the beaches, but it was made possible by years of planning and by millions of people behind the lines: the builders, the suppliers, the families, and the people who prayed. No soldier landed alone.

We believe a battle of that size is being fought right now in the spiritual realm, over what the next generation will believe about God, about themselves, and about eternity. Scripture tells us plainly that our real enemy is not flesh and blood, but the spiritual forces of darkness (Ephesians 6:12).

Here is what we are preparing for. The CoreFire App is being built, from its first day, to grow into an app that can serve millions of people. The Bible Questions are part of its foundation. A young person works through 12 questions about what the Bible teaches, and a mentor reads each answer, asks good questions, and points them back to Scripture, until their understanding is Solid. CoreFire’s youth-train-youth model multiplies it: one Intern trains a team of eight, and trained young people go on to train the next. As far as we know, no other system is designed to give so many young people the chance to learn, personally and with a mentor beside them, what the Bible says about getting to heaven.

Ground like that is not taken quietly. Each time a young person understands God’s grace, ground is taken back, and the enemy fights back: with discouragement, distraction, broken tools, closed doors, and weary leaders. That is why the Shield Team comes first. Before the first wave goes out, we are building the team behind the lines.

That team is you. Your prayers go into the hearts of young people we may not meet, in cities where CoreFire has not yet opened, and into the lives of the Interns and mentors who will stand beside them. On D-Day, the support behind the lines decided what was possible on the beach. In this battle, we believe prayer does the same.

Today, the CoreFire Prayer Shield opens to its first Prayer Partners, and the Bible Questions open with it. This is the beginning. Thank you for standing on the Shield Team.', 10, 'note', 'progress', '', '', true from ids where k = 'p' returning id)
insert into ids select 'e1', id from e;

insert into updates (entry_id, what, chosen_on, chosen_prec, created_at)
  select id, 'The Shield Team is growing. Passionate people are joining and praying, and each new Prayer Partner strengthens the line. In a battle like this, praying partners are among the most valuable people on the team. To each of you who has joined: thank you.', null, 'day', timestamptz '2026-12-28 08:00-06' from ids where k = 'e1';

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2026-12-15', 'day', 'The protection of prayer

Coach Ty has been building CoreFire since 1986. Over four decades the work has grown: three CoreFire facilities, more than 40,000 participants, youth-led training trusted by professionals from FedEx, Nike, and United Way, and a plan to open Competition Centers and Opportunity Schools in cities across the country. Through each season, one thing has stayed at the center for Coach Ty: teaching young people what the Bible says about how to get to heaven.

Coach Ty has seen what CoreFire training can do, and he has watched the potential grow larger than any one person can carry. He is convinced the most important step now is not another building or another program. It is prayer. So in December 2026 he created the CoreFire Prayer Shield: a team of Prayer Partners who stand behind CoreFire’s young people, Interns, and mentors, and who lift each need to God as the story unfolds.

He also decided the Bible Questions would launch with the Prayer Shield, working on day one, so our first Prayer Partners can try them for themselves, not just read about them. The first 12 questions are not final yet. Before young people begin answering them, we want these questions to be the best they can be, so we are praying for God to bring wise leaders, trained in His Word, to help shape them. The time for that help is now. The goal is simple and eternal: a young person who understands these 12 questions understands what the Bible teaches about getting to heaven.

“The Lord must build your house. If not, the work of the builders is useless.” Psalm 127:1 (EasyEnglish Bible)', 9, 'good', 'progress', 'Coach Ty', '', true from ids where k = 'p' returning id)
insert into ids select 'e2', id from e;

insert into updates (entry_id, what, chosen_on, chosen_prec, created_at)
  select id, 'How you can help: try the 12 Bible Questions in this app. On the main page, tap “Bible Questions and Crew Challenges.” Then tap “Send comment” to share your suggestions with Coach Ty. Your suggestions help shape the questions young people will answer.', null, 'day', timestamptz '2026-12-27 14:30-06' from ids where k = 'e2';

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2005-01-01', 'year', 'Thousands trained, one paper at a time

Long before there was an app, there were the questions. CoreFire Interns Stephen Hackett, Seth Holler, and Ashley Adams Mellen wrote the first 12 Bible Questions. For years, CoreFire Interns guided thousands of young people through them on paper. Mentors read each answer by hand and marked it Solid, Research, Respond, or Pending, the same four buttons the app uses today. The training worked. The paper made it slow. The lesson: these questions change lives, so the next step was to make them easier to reach.', 8, 'good', 'answered', 'Stephen Hackett, Seth Holler, Ashley Adams Mellen', 'Memphis', true from ids where k = 'p' returning id)
insert into ids select 'e3', id from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2010-01-01', 'year', 'The first digital version

University of Memphis student John Burr built the first digital version of the CoreFire Bible Questions as his senior project, and earned an A. For the first time, the questions young people had answered on paper lived in software. Affordable web hosting was not yet within reach, so the system could not grow beyond the classroom. But a seed was planted, and what CoreFire learned shaped each version that followed.', 7, 'good', 'same', 'John Burr', 'University of Memphis', true from ids where k = 'p' returning id)
insert into ids select 'e4', id from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2011-01-01', 'year', 'A hard lesson

A development team in India built a version of the CoreFire App. It worked at first, then crashed again and again, and the constant repairs could not be sustained. Andrew Taylor provided the initial funding. We count it as training: we learned what to look for in the tools used to build the app, and how important it is to test along the way. And we kept going.', 5, 'hard', 'differently', 'Andrew Taylor', 'India', true from ids where k = 'p' returning id)
insert into ids select 'e5', id from e;

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2013-01-01', 'year', 'Planned for 1,400. More than 20,000 came.

When CoreFire opened its space in The Salvation Army Kroc Center in Memphis, the plan was for about 1,400 participants in the first year. More than 20,000 came. They came for Rescue Training, CoreFire’s fast-paced team competitions drawn from the CoreFire Commandos story, where each team is led by its own Intern and the day opens with the words, “Today, you are training to be a CoreFire Commando.” Companies came too, and professionals were led through team building by CoreFire student Interns.

The student Interns led the training sessions, and they used the CoreFire App to score each team in gamified challenges. Programmer Trae Cadenhead built the app, and Mark and Linda Lovell provided the funding. It worked so well that CoreFire trained tens of thousands of participants with it. The proof was in: CoreFire training and a well-built app, together, can serve young people at scale.', 8, 'good', 'answered', 'Trae Cadenhead, Mark and Linda Lovell', 'The Salvation Army Kroc Center, Memphis', true from ids where k = 'p' returning id)
insert into ids select 'e6', id from e;

insert into updates (entry_id, what, chosen_on, chosen_prec, created_at)
  select id, 'The next version of the CoreFire App was built to take the training beyond the walls of the Kroc Center, so Interns could keep training young people online. It crashed again and again and could not be sustained. Bill and Heather Seely provided the funding. Another hard lesson, learned on the way to the app we have today.', date '2015-01-01', 'year', timestamptz '2015-06-01 12:00-06' from ids where k = 'e6';

with e as (insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, share)
  select id, date '2018-01-01', 'year', 'The vision refused to quit

Coach Ty kept building. He wrote his own test version of the CoreFire App, which ran more than 200 pages when printed. He gathered decades of ideas in one place, and it became the foundation of the CoreFire App Master Document.', 5, 'note', 'same', 'Coach Ty', '', true from ids where k = 'p' returning id)
insert into ids select 'e7', id from e;

insert into updates (entry_id, what, chosen_on, chosen_prec, created_at)
  select id, 'In 2026, Coach Ty began building with Claude, an AI from Anthropic. In December 2026, the CoreFire Prayer Shield went live, the first working piece of the CoreFire App, with the Bible Questions inside it.', date '2026-01-01', 'year', timestamptz '2026-04-01 12:00-06' from ids where k = 'e7';

update prayers set req_entry_id = (select id from ids where k = 'e1') where id = (select id from ids where k = 'p');

commit;

select p.id, p.title, p.top_spot, p.imp, (select count(*) from entries e where e.prayer_id = p.id) as entries,
  (select count(*) from updates u join entries e on e.id = u.entry_id where e.prayer_id = p.id) as updates from prayers p order by p.id;
