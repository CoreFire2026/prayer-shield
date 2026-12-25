-- Coach Ty asked (Dec 24, 2026) to delete his old test answers to the Bible questions, since the 12 questions
-- changed (Version 3). No real Prayer Partners have answered yet.
delete from bq_threads returning qi, status, (select name from members m where m.id = member_id) as who;
