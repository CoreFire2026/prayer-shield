// CoreFire Prayer Shield server (updated automatically from GitHub)
// CoreFire Prayer Shield: the app's one server function.
// Every page of the app talks to this function. It reads and writes the database,
// sends the emails through Brevo, and runs the scheduled jobs.
import postgres from "npm:postgres@3.4.5";

const env = (k: string, d = "") => Deno.env.get(k) ?? d;
const sql = postgres(env("SUPABASE_DB_URL") || env("DATABASE_URL"), { prepare: false, max: 3, idle_timeout: 20 });
const SITE = env("SITE_URL").replace(/\/$/, "");
const TZ = "America/Chicago";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, "content-type": "application/json" } });

class Oops extends Error {}
const clean = (v: unknown, max = 200) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const cleanText = (v: unknown, max = 6000) => String(v ?? "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

// ------------------------------------------------------------------ email
function emailHtml(o: { heading: string; text: string; button: string; link: string; leave?: boolean }) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f4f1ee;font-family:Arial,Helvetica,sans-serif;color:#161515">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#141313;color:#ffffff;border-radius:14px 14px 0 0;padding:18px 22px;font-size:22px;font-weight:bold">CoreFire Prayer Shield</div>
<div style="background:#ffffff;border-radius:0 0 14px 14px;padding:26px 22px;text-align:center">
<h1 style="font-size:24px;margin:0 0 14px">${o.heading}</h1>
<div style="font-size:19px;line-height:1.5;margin:0 0 24px;text-align:left">${o.text}</div>
<a href="${o.link}" style="display:inline-block;background:#c8202a;color:#ffffff;text-decoration:none;font-size:21px;font-weight:bold;padding:16px 30px;border-radius:12px">${o.button}</a>
</div>
<p style="font-size:15px;color:#5d5754;text-align:center;margin:18px 0">CoreFire Prayer Shield · The Shield Team${o.leave === false ? "" : ` · <a href="{{ params.leave }}" style="color:#5d5754">Unsubscribe</a>`}</p>
</div></body></html>`;
}

type Recipient = { email: string; name: string; params: Record<string, string> };
async function sendEmails(kind: string, subject: string, html: string, recips: Recipient[]) {
  if (!recips.length) return 0;
  const key = env("BREVO_API_KEY");
  if (!key) {
    // Test mode: nothing is sent, but the attempt is written to the email log.
    await sql`insert into email_log (kind, recipients, subject, ok, detail)
      values (${kind}, ${recips.length}, ${subject}, true, ${"TEST MODE " + JSON.stringify(recips.slice(0, 3).map((r) => r.params))})`;
    return recips.length;
  }
  let sent = 0;
  for (let i = 0; i < recips.length; i += 90) {
    const chunk = recips.slice(i, i + 90);
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: env("SENDER_NAME", "Coach Ty Cobb"), email: env("SENDER_EMAIL") },
        subject,
        htmlContent: html,
        messageVersions: chunk.map((r) => ({ to: [{ email: r.email, name: r.name }], params: r.params })),
      }),
    });
    const detail = res.ok ? "" : (await res.text()).slice(0, 500);
    await sql`insert into email_log (kind, recipients, subject, ok, detail) values (${kind}, ${chunk.length}, ${subject}, ${res.ok}, ${detail})`;
    if (res.ok) sent += chunk.length;
  }
  return sent;
}
const personal = (m: { key: string }, extra = "") => ({
  link: `${SITE}/?k=${m.key}${extra}`,
  leave: `${SITE}/?k=${m.key}&leave=1`,
});
// Words Coach Ty types for an email: safe HTML, line breaks kept, and no "{{" that Brevo would read as code.
const emailWords = (t: string) => esc(t).replace(/[{}]/g, (c) => (c === "{" ? "&#123;" : "&#125;")).replace(/\n/g, "<br>");
// The usual words. The admin page starts each box with these same words; empty boxes fall back to them.
const USUAL = {
  prayerSubject: "A new prayer for CoreFire is ready",
  prayerText: "Thank you for standing with us on the Shield Team. A new prayer is waiting for you.\n\nTapping the button opens the prayer.",
  againSubject: "Let’s pray again for CoreFire",
  againText: "Thank you for standing with us on the Shield Team. We are bringing this prayer back to the top, and we would love for you to pray it with us again.\n\nTapping the button opens the prayer.",
  personalSubject: "Would you pray this with us?",
  personalText: "I am sending you this prayer personally, because it matters a lot right now. Tap the button to read it, and to see part of the journey so far.",
  reminderSubject: "A prayer is still waiting for you",
  reminderText: "Last week, Coach Ty sent you a prayer for CoreFire. It is still waiting for you, along with part of the journey so far.\n\nTap the button to read it.",
  inviteSubject: "You are invited to the Shield Team",
  inviteText: "Coach Ty Cobb invited you to join the Shield Team, a group of Prayer Partners who pray for CoreFire. About once a week, you will receive a short prayer by email. Simply open it.\n\nTap the button below to see Prayer Shield. If you would rather not take part, tap Unsubscribe at the bottom of this email.",
};
const firstName = (n: string) => n.split(/\s+/)[0].replace(/[<>{}]/g, "");

async function emailLink(m: { key: string; name: string; email: string }, welcome: boolean) {
  const html = emailHtml({
    heading: welcome ? "Welcome to the Shield Team" : "Your Prayer Shield link",
    text: welcome
      ? "Thank you for praying for CoreFire. About once a week, you will receive a short prayer by email. Simply open it.<br><br>This button is your personal link to Prayer Shield. Keep this email in case you ever need it on a new phone."
      : "Here is your personal link to Prayer Shield. Tap the button on the phone or computer where you would like to read the prayers.",
    button: "Open Prayer Shield",
    link: "{{ params.link }}",
  });
  return sendEmails(welcome ? "welcome" : "link", welcome ? "Welcome to the Shield Team" : "Your Prayer Shield link", html,
    [{ email: m.email, name: m.name, params: personal(m) }]);
}

async function sendPrayer(id: number) {
  const [p] = await sql`update prayers set sent_at = now(), last_sent_at = now() where id = ${id} and sent_at is null returning id, request, email_subject, email_text`;
  if (!p) return 0;
  // Part 3 becomes the first entry in the story of this prayer.
  const [e] = await sql`insert into entries (prayer_id, happened_on, what, kind, status)
    values (${id}, (now() at time zone ${TZ})::date, ${p.request}, 'note', 'progress') returning id`;
  await sql`update prayers set req_entry_id = ${e.id}, req_update_id = null where id = ${id}`;
  const ms = await sql`select key, name, email from members where left_at is null and email is not null`;
  const subject = p.email_subject || USUAL.prayerSubject;
  const html = emailHtml({
    heading: esc(subject),
    text: emailWords(p.email_text || USUAL.prayerText),
    button: "Open Today’s Prayer",
    link: "{{ params.link }}",
  });
  return sendEmails("prayer", subject, html,
    ms.map((m) => ({ email: m.email, name: m.name, params: personal(m as { key: string }, `&p=${id}`) })));
}

// Send a prayer again: the same prayer request, a new round of counting.
async function sendAgain(sendId: number) {
  const [s] = await sql`update prayer_sends set sent_at = now() where id = ${sendId} and sent_at is null
    returning prayer_id, round, email_subject, email_text, thanks, protection, request, verse, add_to_entry, entry_label`;
  if (!s) return 0;
  await sql`update prayers set round = ${s.round}, last_sent_at = now() where id = ${s.prayer_id}`;
  const isNew = s.request != null;   // a new prayer in this story (not the same prayer again)
  if (isNew) {
    await sql`update prayers set thanks = ${s.thanks ?? ""}, protection = ${s.protection ?? ""}, request = ${s.request}, verse = ${s.verse ?? ""} where id = ${s.prayer_id}`;
    const label = LABELS.includes(String(s.entry_label ?? "")) && s.entry_label != null ? String(s.entry_label) : null;
    const [target] = s.add_to_entry ? await sql`select id from entries where id = ${s.add_to_entry} and prayer_id = ${s.prayer_id}` : [];
    if (target) {
      const [u] = await sql`insert into updates (entry_id, what) values (${target.id}, ${s.request}) returning id`;
      if (label !== null) await sql`update entries set status = ${label} where id = ${target.id}`;
      await sql`update prayers set req_entry_id = ${target.id}, req_update_id = ${u.id} where id = ${s.prayer_id}`;
    } else {
      const [e] = await sql`insert into entries (prayer_id, happened_on, what, kind, status)
        values (${s.prayer_id}, (now() at time zone ${TZ})::date, ${s.request}, 'note', ${label ?? "progress"}) returning id`;
      await sql`update prayers set req_entry_id = ${e.id}, req_update_id = null where id = ${s.prayer_id}`;
    }
  }
  const ms = await sql`select key, name, email from members where left_at is null and email is not null`;
  const subject = s.email_subject || (isNew ? USUAL.prayerSubject : USUAL.againSubject);
  const html = emailHtml({
    heading: esc(subject),
    text: emailWords(s.email_text || (isNew ? USUAL.prayerText : USUAL.againText)),
    button: isNew ? "Open Today’s Prayer" : "Open the Prayer",
    link: "{{ params.link }}",
  });
  return sendEmails(isNew ? "prayer" : "prayer again", subject, html,
    ms.map((m) => ({ email: m.email, name: m.name, params: personal(m as { key: string }, `&p=${s.prayer_id}`) })));
}

// Send a prayer to one person. The link uses the sending's own key (?s=), so it works before they are a Prayer Partner.
async function emailPersonal(ps: { key: string; name: string; email: string; email_subject: string; email_text: string }, reminder = false, base = SITE) {
  const subject = reminder ? USUAL.reminderSubject : (ps.email_subject || USUAL.personalSubject);
  const html = emailHtml({
    heading: esc(subject),
    text: emailWords(reminder ? USUAL.reminderText : (ps.email_text || USUAL.personalText)),
    button: "Open the Prayer",
    link: "{{ params.link }}",
  });
  return sendEmails(reminder ? "personal reminder" : "personal prayer", subject, html,
    [{ email: ps.email, name: ps.name, params: { link: `${base}/?s=${ps.key}`, leave: `${base}/?s=${ps.key}&leave=1` } }]);
}
const GAP_DAYS = 60;   // an invitation that was not opened: wait this long before sending that person another prayer

// ---------- Bible Questions: shared by Coach Ty's admin and the mentors' page
async function mentorByKey(key: unknown) {
  const [mt] = await sql`select id, name from mentors where key = ${clean(key, 80)} and removed_at is null`;
  if (!mt) throw new Oops("This mentor link is not active. Please ask Coach Ty for a new one.");
  return mt;
}
async function bqList() {
  return await sql`select t.id, t.qi, t.status, t.waiting, t.solid_at, m.name, mt.name as claimed_name,
      (select json_build_object('who', p.who, 'kind', p.kind, 'text', p.text, 'at', p.created_at) from bq_posts p where p.thread_id = t.id order by p.id desc limit 1) as last
    from bq_threads t join members m on m.id = t.member_id left join mentors mt on mt.id = t.claimed_by
    order by t.waiting desc, case when t.waiting then t.updated_at end asc, t.updated_at desc`;
}
async function bqThread(id: number) {
  const [t] = await sql`select t.id, t.qi, t.status, t.waiting, t.solid_at, m.name, mt.name as claimed_name, t.claimed_by
    from bq_threads t join members m on m.id = t.member_id left join mentors mt on mt.id = t.claimed_by where t.id = ${id}`;
  if (!t) throw new Oops("That conversation was not found.");
  const posts = await sql`select who, kind, text, verse_ref, verse_text, status, mentor_name, ai_help, created_at as at from bq_posts where thread_id = ${t.id} order by id`;
  return { thread: t, posts };
}
// deno-lint-ignore no-explicit-any
async function bqReply(id: number, b: any, mentorName: string, mentorId: number | null) {
  const text = cleanText(b.text, 6000);
  if (!text) throw new Oops("Please type your reply.");
  const st = ["respond", "research", "solid"].includes(String(b.status)) ? String(b.status) : "";
  const [t] = await sql`select t.id, t.qi, t.status, t.claimed_by, m.key, m.name, m.email, m.left_at from bq_threads t join members m on m.id = t.member_id where t.id = ${id}`;
  if (!t) throw new Oops("That conversation was not found.");
  if (mentorId && t.claimed_by && t.claimed_by !== mentorId) throw new Oops("Another mentor is answering this one.");
  const ai = !!b.ai_help;
  await sql`insert into bq_posts (thread_id, who, kind, text, verse_ref, verse_text, status, mentor_name, ai_help)
    values (${t.id}, 'mentor', 'reply', ${text}, ${clean(b.verse_ref, 80)}, ${cleanText(b.verse_text, 2000)}, ${st}, ${mentorName}, ${ai})`;
  // Solid is earned once and kept, with the date it was earned.
  const newSt = t.status === "solid" ? "solid" : (st || t.status);
  await sql`update bq_threads set status = ${newSt}, waiting = false, claimed_by = null, claimed_at = null,
    solid_at = case when ${newSt} = 'solid' then coalesce(solid_at, now()) else solid_at end, updated_at = now() where id = ${t.id}`;
  if (!t.left_at && t.email) {
    const subject = `${mentorName} replied to your answer on Bible Question ${t.qi + 1}`;
    const html = emailHtml({
      heading: "You have a reply",
      text: `Thank you for taking part in the Bible Questions. ${esc(mentorName)} replied to what you wrote on question ${t.qi + 1}.`,
      button: "Read the reply",
      link: "{{ params.link }}",
      leave: true,
    });
    await sendEmails("bq reply", subject, html, [{ email: t.email, name: t.name, params: personal(t as { key: string }, `&bq=${t.qi + 1}`) }]);
  }
}

// Totals for one prayer request: group sendings and personal sendings, counted separately and together.
async function prayerTotals(id: number) {
  const [t] = await sql`select
      (select count(*) from opens where prayer_id = ${id})::int as group_prayed,
      (select count(*) from personal_sends where prayer_id = ${id} and sent_at is not null)::int as p_sent,
      (select count(*) from personal_sends where prayer_id = ${id} and opened_at is not null)::int as p_prayed,
      (select count(*) from personal_sends where prayer_id = ${id} and joined_here)::int as p_joined,
      (select count(*) from personal_sends where prayer_id = ${id} and invite and sent_at is not null)::int as p_invites,
      (select count(*) from (select member_id from opens where prayer_id = ${id}
         union select member_id from personal_sends where prayer_id = ${id} and opened_at is not null and member_id is not null) u)::int as people`;
  const list = await sql`select name, email, invite, joined_here, sent_at, opened_at, reminded_at from personal_sends
    where prayer_id = ${id} and sent_at is not null order by sent_at desc limit 200`;
  return { ...t, all: t.group_prayed + t.p_prayed, list };
}

// ------------------------------------------------------------------ shared reads
// Teams are listed A to Z, with "Other / Not listed" last.
const teamsAll = () => sql`select id, grp, name, slug from teams order by grp, (slug = 'other'), lower(name)`;
const short = (s: string, n = 60) => (s.length > n ? s.slice(0, n - 1).trim() + "…" : s);
// A prayer's label comes from its newest entry that set one; otherwise its starting label.
const LABEL = sql`coalesce((select e.status from entries e where e.prayer_id = p.id and e.status <> 'same'
  order by e.happened_on desc, e.id desc limit 1), p.status)`;
const LABELS = ["", "answered", "progress", "differently"];
// A date someone chose: a full day, a month and year, or a year only. Returns the first day of that span.
const PRECS = ["day", "month", "year"];
const chosenDate = (v: unknown, precIn: unknown, required = true) => {
  const prec = PRECS.includes(String(precIn)) ? String(precIn) : "day";
  const t = clean(v, 10);
  if (!t) { if (required) throw new Oops("Please check the date."); return { day: null, prec }; }
  const m = t.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m) throw new Oops("Please check the date.");
  const day = prec === "year" ? `${m[1]}-01-01` : prec === "month" ? `${m[1]}-${m[2] ?? "01"}-01` : `${m[1]}-${m[2] ?? "01"}-${m[3] ?? "01"}`;
  if (isNaN(Date.parse(day)) || Number(m[1]) < 1900 || Date.parse(day) > Date.now() + 86400000) throw new Oops("Please check the date.");
  return { day, prec };
};
// "Who" and "Where": up to 3 names each, separated by commas.
const names3 = (v: unknown, label: string, max: number) => {
  const list = clean(v, max).split(",").map((x) => x.trim()).filter(Boolean);
  if (list.length > 3) throw new Oops(`Please list up to 3 for “${label}.” For more, start a new entry.`);
  return list.join(", ");
};
// The updates inside each entry, as JSON for the pages.
const UPD = (col: string) => sql`coalesce((select json_agg(json_build_object('id', u.id, 'what', u.what, 'chosen_on', u.chosen_on, 'chosen_prec', u.chosen_prec,
  'created_at', u.created_at) order by u.created_at, u.id) from updates u where u.${sql(col)} = e.id), '[]')`;
// Sorting keys for a prayer request: its newest activity and its oldest date (chosen dates first).
const PKEYS = sql`greatest(coalesce(p.last_sent_at, p.sent_at)::date,
    (select max(e.happened_on) from entries e where e.prayer_id = p.id),
    (select max((u.created_at at time zone 'America/Chicago')::date) from updates u join entries e on e.id = u.entry_id where e.prayer_id = p.id)) as new_at,
  least(p.sent_at::date, (select min(e.happened_on) from entries e where e.prayer_id = p.id),
    (select min(u.chosen_on) from updates u join entries e on e.id = u.entry_id where e.prayer_id = p.id)) as old_at,
  (select count(*) from entries e where e.prayer_id = p.id and e.status in ('answered','differently'))::int as answered`;

// Shared checks for an entry that is added or edited.
const entryFields = (b: any) => {
  const what = cleanText(b.what, 6000);
  if (!what) throw new Oops("Please write what happened.");
  const { day, prec } = chosenDate(b.happened_on, b.date_prec);
  const kind = ["good", "note", "hard"].includes(String(b.kind)) ? String(b.kind) : "note";
  const status = ["same", ...LABELS].includes(String(b.status ?? "same")) ? String(b.status ?? "same") : "same";
  return { what, day: day as string, prec, kind, status, who: names3(b.who, "Who", 200), place: names3(b.place, "Where", 160) };
};
// My Prayers, with their entries, for one person (or for everyone, on the admin side).
// deno-lint-ignore no-explicit-any
const myPrayers = (where: any) => sql`select p.id, p.title, p.request, p.imp, p.rank_log, p.created_at as sent_at, m.name,
    coalesce((select e.status from my_entries e where e.my_prayer_id = p.id and e.status <> 'same' order by e.happened_on desc, e.id desc limit 1), p.status) as status,
    coalesce((select json_agg(json_build_object('id', e.id, 'happened_on', e.happened_on, 'date_prec', e.date_prec, 'what', e.what, 'imp', e.imp, 'rank_log', e.rank_log,
        'kind', e.kind, 'status', e.status, 'who', e.who, 'place', e.place, 'created_at', e.created_at, 'updates', ${UPD("my_entry_id")}) order by e.happened_on, e.id)
      from my_entries e where e.my_prayer_id = p.id), '[]') as entries
  from my_prayers p join members m on m.id = p.member_id where ${where} order by p.created_at desc`;
const imp10 = (v: unknown) => { const n = Math.round(Number(v)); if (!(n >= 1 && n <= 10)) throw new Oops("Please choose a number from 1 to 10."); return n; };
async function teamOk(id: unknown, grp: string) {
  if (id === null || id === undefined || id === "") return null;
  const [t] = await sql`select id from teams where id = ${Number(id)} and grp = ${grp}`;
  if (!t) throw new Oops("That team was not found.");
  return t.id as number;
}
async function memberByKey(key: unknown) {
  const k = clean(key, 80);
  if (!k) throw new Oops("Missing personal link.");
  const [m] = await sql`select * from members where key = ${k}`;
  if (!m) throw new Oops("We could not find you on the Shield Team.");
  return m;
}
const curRound = (prayerId: number) => sql`(select round from prayers where id = ${prayerId})`;
async function coverage(prayerId: number, round?: number) {
  const rd = round ?? (await sql`select round from prayers where id = ${prayerId}`)[0]?.round ?? 1;
  const [r] = await sql`select (select count(*) from members where left_at is null and email is not null)::int as total,
    (select count(*) from opens o join members m on m.id = o.member_id where o.prayer_id = ${prayerId} and o.round = ${rd} and m.left_at is null)::int as prayed`;
  return { total: r.total as number, prayed: r.prayed as number, pct: r.total ? Math.round((r.prayed * 100) / r.total) : 0 };
}
async function teamRows(prayerId: number) {
  return await sql`select t.id, t.grp, t.name, t.slug, count(m.id)::int as size, count(o.member_id)::int as prayed
    from teams t
    left join members m on m.left_at is null and (m.loc_team = t.id or m.ent_team = t.id or m.part_team = t.id or m.voc_team = t.id)
    left join opens o on o.member_id = m.id and o.prayer_id = ${prayerId} and o.round = ${curRound(prayerId)}
    group by t.id order by t.grp, (t.slug = 'other'), lower(t.name)`;
}

// ------------------------------------------------------------------ admin
async function requireAdmin(token: unknown) {
  const t = clean(token, 100);
  const [s] = t ? await sql`select token from admin_sessions where token = ${t} and expires_at > now()` : [];
  if (!s) throw new Oops("ADMIN_LOGIN_NEEDED");
}

async function summaryEmail(prayerId: number, when: string, round?: number) {
  const [p] = await sql`select id, request from prayers where id = ${prayerId}`;
  const c = await coverage(prayerId, round);
  const rows = (await teamRows(prayerId)).filter((r) => r.size > 0)
    .map((r) => ({ name: String(r.name), prayed: Number(r.prayed), size: Number(r.size), pct: Math.round((r.prayed * 100) / r.size) }))
    .sort((a, b) => b.pct - a.pct);
  const list = rows.map((r) => `${esc(r.name)}: ${r.prayed} of ${r.size} (${r.pct}%)`).join("<br>");
  const html = emailHtml({
    heading: `${c.prayed} of ${c.total} prayed (${c.pct}%)`,
    text: `<strong>${esc(short(p.request, 90))}</strong><br>${when}<br><br>${list || "No teams have members yet."}`,
    button: "Open Prayer Shield Admin",
    link: `${SITE}/admin.html`,
    leave: false,
  });
  await sendEmails("summary", `Prayer Shield: ${c.prayed} of ${c.total} prayed (${c.pct}%)`, html,
    [{ email: env("ADMIN_EMAIL", env("SENDER_EMAIL")), name: "Coach Ty", params: {} }]);
}

// ------------------------------------------------------------------ actions
const actions: Record<string, (b: Record<string, unknown>) => Promise<unknown>> = {
  // ---------- public
  async teams(b) {
    const teams = await teamsAll();
    const via = clean(b.via, 80);
    const pre = via ? teams.find((t) => t.slug === via) : null;
    return { teams, preselect: pre ? { id: pre.id, grp: pre.grp, name: pre.name } : null };
  },

  async join(b) {
    const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase();
    if (name.length < 2) throw new Oops("Please type your first and last name.");
    if (!emailOk(email)) throw new Oops("Please check your email address.");
    const loc = await teamOk(b.loc, "loc"), ent = await teamOk(b.ent, "ent"), part = await teamOk(b.part, "part"), voc = await teamOk(b.voc, "voc");
    const [old] = await sql`select * from members where email = ${email}`;
    if (old) {
      if (old.left_at) await sql`update members set left_at = null, name = ${name}, loc_team = ${loc}, ent_team = ${ent}, part_team = ${part}, voc_team = ${voc} where id = ${old.id}`;
      await emailLink({ key: old.key, name, email }, false);
      return { existing: true, rejoined: !!old.left_at };
    }
    const [m] = await sql`insert into members (name, email, loc_team, ent_team, part_team, voc_team, joined_via)
      values (${name}, ${email}, ${loc}, ${ent}, ${part}, ${voc}, ${clean(b.via, 80) || "join page"}) returning key, name, email`;
    await emailLink(m as { key: string; name: string; email: string }, true);
    return { key: m.key, name: m.name };
  },

  async ping() { return { ok: true, version: "2026-12-30 message several teams" }; },

  async resend(b) {
    const email = clean(b.email, 120).toLowerCase();
    const [m] = await sql`select key, name, email from members where email = ${email} and left_at is null`;
    if (m) await emailLink(m as { key: string; name: string; email: string }, false);
    return { ok: true }; // the same answer either way, so nobody can test which emails are on the team
  },

  async me(b) {
    const m = await memberByKey(b.key);
    if (m.left_at) return { left: true, name: m.name };
    const prayers = await sql`select p.id, p.title, p.req_entry_id, p.req_update_id, p.thanks, p.protection, p.request, p.verse, coalesce(p.last_sent_at, p.sent_at) as sent_at, p.sent_at as first_sent, p.round, p.imp, p.top_spot, ${LABEL} as status,
        (select count(*) from opens o where o.prayer_id = p.id and o.round = p.round)::int as prayed,
        exists (select 1 from opens o where o.prayer_id = p.id and o.round = p.round and o.member_id = ${m.id}) as opened,
        coalesce((select json_agg(json_build_object('id', e.id, 'happened_on', e.happened_on, 'date_prec', e.date_prec, 'what', e.what, 'imp', e.imp,
            'kind', e.kind, 'status', e.status, 'who', e.who, 'place', e.place, 'value', e.value, 'created_at', e.created_at, 'updates', ${UPD("entry_id")}) order by e.happened_on, e.id)
          from entries e where e.prayer_id = p.id and e.share), '[]') as entries
      from prayers p where p.sent_at is not null order by coalesce(p.last_sent_at, p.sent_at) desc, p.id desc`;
    const last10 = prayers.slice(0, 10);
    return {
      name: m.name, loc: m.loc_team, ent: m.ent_team, part: m.part_team, voc: m.voc_team,
      teams: await teamsAll(), prayers,
      faith: { mine: last10.filter((p) => p.opened).length, of: last10.length },
      planUrl: env("PLAN_URL"),
    };
  },

  async open(b) {
    const m = await memberByKey(b.key);
    if (m.left_at) return { ok: false };
    const id = Number(b.prayer);
    const [justNow] = await sql`select 1 from personal_sends where member_id = ${m.id} and prayer_id = ${id} and opened_at > now() - interval '1 day'`;
    if (justNow) return { ok: true, personal: true };
    await sql`insert into opens (prayer_id, member_id, round)
      select ${id}, ${m.id}, round from prayers where id = ${id} and sent_at is not null
      on conflict do nothing`;
    return { ok: true };
  },

  // Someone tapped the button in a prayer sent just to them.
  async personal_open(b) {
    const [ps] = await sql`select * from personal_sends where key = ${clean(b.s, 80)}`;
    if (!ps) throw new Oops("This link is no longer active. Please ask Coach Ty for a new one.");
    let [m] = ps.member_id ? await sql`select * from members where id = ${ps.member_id}`
      : ps.email ? await sql`select * from members where email = ${ps.email}` : [];
    // Texted without an email: the same person tapping a second texted prayer is matched by phone, or by an earlier texted prayer with the same name.
    if (!m && !ps.email && ps.phone) [m] = await sql`select * from members where phone = ${ps.phone}`;
    if (!m && !ps.email) [m] = await sql`select m.* from personal_sends x join members m on m.id = x.member_id
      where x.via = 'text' and x.joined_here and lower(x.name) = lower(${ps.name}) and m.email is null limit 1`;
    if (b.leave) {
      if (m && !m.left_at) return { key: m.key, prayer: ps.prayer_id, leave: true };
      if (ps.email) await sql`insert into no_email (email, why) values (${ps.email}, 'unsubscribe from a personal prayer') on conflict do nothing`;
      return { declined: true };
    }
    let welcome = false;
    if (!m) {
      [m] = await sql`insert into members (name, email, phone, loc_team, ent_team, part_team, voc_team, joined_via)
        values (${ps.name}, ${ps.email}, ${ps.phone}, ${ps.loc_team}, ${ps.ent_team}, ${ps.part_team}, ${ps.voc_team}, ${ps.via === "text" ? "texted a prayer" : "invited with a prayer"}) returning *`;
      if (ps.email) await sql`delete from no_email where email = ${ps.email}`;
      welcome = true;
    }
    await sql`update personal_sends set member_id = ${m.id}, opened_at = coalesce(opened_at, now()),
      joined_here = joined_here or ${welcome} where id = ${ps.id}`;
    return { key: m.key, prayer: ps.prayer_id, welcome, name: firstName(m.name) };
  },

  async settings(b) {
    const m = await memberByKey(b.key);
    const loc = await teamOk(b.loc, "loc"), ent = await teamOk(b.ent, "ent"), part = await teamOk(b.part, "part");
    const voc = b.voc === undefined ? m.voc_team : await teamOk(b.voc, "voc");   // older pages do not send it
    await sql`update members set loc_team = ${loc}, ent_team = ${ent}, part_team = ${part}, voc_team = ${voc} where id = ${m.id}`;
    return { ok: true };
  },

  async leave(b) {
    const m = await memberByKey(b.key);
    await sql`update members set left_at = now() where id = ${m.id} and left_at is null`;
    return { ok: true };
  },

  async rejoin(b) {
    const m = await memberByKey(b.key);
    await sql`update members set left_at = null where id = ${m.id}`;
    return { ok: true };
  },

  // ---------- admin
  async admin_login(b) {
    const [{ n }] = await sql`select count(*)::int as n from admin_attempts where not ok and at > now() - interval '15 minutes'`;
    if (n >= 8) throw new Oops("Too many tries. Please wait 15 minutes and try again.");
    const pin = env("ADMIN_PIN");
    const ok = !!pin && clean(b.pin, 20) === pin;
    await sql`insert into admin_attempts (ok) values (${ok})`;
    if (!ok) throw new Oops("That PIN did not match.");
    const token = hex(24);
    await sql`insert into admin_sessions (token, expires_at) values (${token}, now() + interval '365 days')`;
    return { token };
  },

  async admin_home(b) {
    await requireAdmin(b.token);
    const sent = await sql`select id, coalesce(nullif(title, ''), request) as request, coalesce(last_sent_at, sent_at) as sent_at from prayers where sent_at is not null order by coalesce(last_sent_at, sent_at) desc, id desc limit 8`;
    const recent = [];
    for (const p of sent) recent.push({ id: p.id, title: short(p.request), sent_at: p.sent_at, ...(await coverage(p.id)) });
    const scheduled = [
      ...(await sql`select id, request, send_at from prayers where sent_at is null order by send_at`)
        .map((p) => ({ id: p.id, title: short(p.request), send_at: p.send_at })),
      ...(await sql`select s.id, coalesce(nullif(p.title, ''), p.request) as ptitle, s.request is not null as fresh, s.send_at from prayer_sends s join prayers p on p.id = s.prayer_id where s.sent_at is null order by s.send_at`)
        .map((s) => ({ id: s.id, again: true, title: (s.fresh ? "New prayer in: " : "Again: ") + short(s.ptitle), send_at: s.send_at })),
    ];
    const [{ total }] = await sql`select count(*)::int as total from members where left_at is null and email is not null`;
    let topTeam = null;
    if (recent[0]) {
      const rows = (await teamRows(recent[0].id)).filter((r) => r.grp === "loc" && r.size >= 3 && r.slug !== "other")
        .map((r) => ({ name: r.name, pct: Math.round((r.prayed * 100) / r.size) })).sort((a, b) => b.pct - a.pct);
      topTeam = rows[0] ?? null;
    }
    return { total, recent: recent.reverse(), scheduled, topTeam, site: SITE };
  },

  async admin_post(b) {
    await requireAdmin(b.token);
    const thanks = cleanText(b.thanks, 3000), protection = cleanText(b.protection, 3000), request = cleanText(b.request, 3000), verse = cleanText(b.verse, 600);
    if (!request) throw new Oops("Please write the specific request (part 3).");
    const when = b.send_at ? new Date(String(b.send_at)) : new Date();
    if (isNaN(when.getTime())) throw new Oops("Please check the send time.");
    const eSub = clean(b.email_subject, 150), eText = cleanText(b.email_text, 3000);
    // A new prayer inside an existing prayer request: it is sent like "send again", with new words,
    // and part 3 becomes a new entry (or an update to an entry Coach Ty picked).
    if (b.prayer_id) {
      const pid = Number(b.prayer_id);
      const [old] = await sql`select id from prayers where id = ${pid} and sent_at is not null`;
      if (!old) throw new Oops("That prayer request was not found.");
      const [w] = await sql`select count(*)::int as n from prayer_sends where prayer_id = ${pid} and sent_at is null`;
      if (w.n) throw new Oops("A prayer for this prayer request is already scheduled. Cancel it first, or pick another time.");
      const toEntry = b.add_to_entry ? Number(b.add_to_entry) : null;
      if (toEntry) { const [e] = await sql`select id from entries where id = ${toEntry} and prayer_id = ${pid}`; if (!e) throw new Oops("That entry was not found."); }
      const label = LABELS.includes(String(b.entry_label ?? "-")) ? String(b.entry_label) : null;
      const [s] = await sql`insert into prayer_sends (prayer_id, round, send_at, email_subject, email_text, thanks, protection, request, verse, add_to_entry, entry_label)
        values (${pid}, (select greatest(coalesce(max(round), 1), (select round from prayers where id = ${pid})) + 1 from prayer_sends where prayer_id = ${pid}),
          ${when}, ${eSub}, ${eText}, ${thanks}, ${protection}, ${request}, ${verse}, ${toEntry}, ${label}) returning id`;
      if (when.getTime() <= Date.now() + 60_000) return { id: pid, sent: await sendAgain(s.id) };
      return { id: pid, scheduled: when.toISOString() };
    }
    const title = clean(b.title, 120) || short(request, 60);
    const [p] = await sql`insert into prayers (title, thanks, protection, request, verse, send_at, email_subject, email_text) values (${title}, ${thanks}, ${protection}, ${request}, ${verse}, ${when}, ${eSub}, ${eText}) returning id`;
    if (when.getTime() <= Date.now() + 60_000) {
      const n = await sendPrayer(p.id);
      return { id: p.id, sent: n };
    }
    return { id: p.id, scheduled: when.toISOString() };
  },

  async admin_cancel(b) {
    await requireAdmin(b.token);
    await sql`delete from prayers where id = ${Number(b.id)} and sent_at is null`;
    return { ok: true };
  },

  // ---------- Feedback about the app
  async feedback_send(b) {
    const m = await memberByKey(b.key);
    const text = cleanText(b.text, 4000);
    if (!text) throw new Oops("Please type your feedback first.");
    await sql`insert into feedback (member_id, text) values (${m.id}, ${text})`;
    return { ok: true };
  },

  async admin_feedback(b) {
    await requireAdmin(b.token);
    return { feedback: await sql`select f.text, f.created_at as at, m.name from feedback f join members m on m.id = f.member_id order by f.id desc limit 500` };
  },

  // ---------- My Prayers (each person's own prayers)
  async my_list(b) {
    const m = await memberByKey(b.key);
    return { prayers: await myPrayers(sql`p.member_id = ${m.id}`) };
  },

  async my_add(b) {
    const m = await memberByKey(b.key);
    const request = cleanText(b.request, 3000);
    if (!request) throw new Oops("Please type your prayer request.");
    const begin = cleanText(b.begin_text, 6000);
    const c = begin ? chosenDate(b.begin_on, b.begin_prec) : null;
    const [n] = await sql`select count(*)::int as n from my_prayers where member_id = ${m.id}`;
    if (n.n >= 500) throw new Oops("You have reached the limit for this test.");
    const title = clean(b.title, 120) || short(request, 60);
    const [p] = await sql`insert into my_prayers (member_id, title, request, imp) values (${m.id}, ${title}, ${request}, ${imp10(b.imp)}) returning id`;
    // "When did this prayer begin?" becomes the first, oldest entry.
    if (begin && c) await sql`insert into my_entries (my_prayer_id, happened_on, date_prec, what, kind, status) values (${p.id}, ${c.day}, ${c.prec}, ${begin}, 'note', 'progress')`;
    return { id: p.id };
  },

  async my_rank(b) {
    const m = await memberByKey(b.key);
    const n = imp10(b.imp);
    await sql`update my_prayers set rank_log = rank_log || jsonb_build_array(jsonb_build_object('imp', imp, 'at', now())), imp = ${n}
      where id = ${Number(b.id)} and member_id = ${m.id} and imp <> ${n}`;
    return { ok: true };
  },

  async my_entry_add(b) {
    const m = await memberByKey(b.key);
    const f = entryFields(b);
    const [p] = await sql`select id from my_prayers where id = ${Number(b.prayer)} and member_id = ${m.id}`;
    if (!p) throw new Oops("That prayer was not found.");
    await sql`insert into my_entries (my_prayer_id, happened_on, date_prec, what, imp, kind, status, who, place)
      values (${p.id}, ${f.day}, ${f.prec}, ${f.what}, ${imp10(b.imp)}, ${f.kind}, ${f.status}, ${f.who}, ${f.place})`;
    return { ok: true };
  },

  // Editing and removing your own prayers and entries.
  async my_edit(b) {
    const m = await memberByKey(b.key);
    const request = cleanText(b.request, 3000);
    if (!request) throw new Oops("Please type your prayer request.");
    await sql`update my_prayers set request = ${request}, title = coalesce(nullif(${clean(b.title, 120)}, ''), title) where id = ${Number(b.id)} and member_id = ${m.id}`;
    return { ok: true };
  },

  async my_delete(b) {
    const m = await memberByKey(b.key);
    const [p] = await sql`select id from my_prayers where id = ${Number(b.id)} and member_id = ${m.id}`;
    if (p) { await sql`delete from my_entries where my_prayer_id = ${p.id}`; await sql`delete from my_prayers where id = ${p.id}`; }
    return { ok: true };
  },

  async my_entry_edit(b) {
    const m = await memberByKey(b.key);
    const f = entryFields(b);
    await sql`update my_entries e set happened_on = ${f.day}, date_prec = ${f.prec}, what = ${f.what}, kind = ${f.kind}, status = ${f.status}, who = ${f.who}, place = ${f.place}
      from my_prayers p where e.id = ${Number(b.id)} and p.id = e.my_prayer_id and p.member_id = ${m.id}`;
    return { ok: true };
  },

  // Updates inside a Prayer Partner's own entries.
  async my_update_add(b) {
    const m = await memberByKey(b.key);
    const what = cleanText(b.what, 6000);
    if (!what) throw new Oops("Please write the update.");
    const c = chosenDate(b.chosen_on, b.chosen_prec, false);
    const [e] = await sql`select e.id from my_entries e join my_prayers p on p.id = e.my_prayer_id where e.id = ${Number(b.entry)} and p.member_id = ${m.id}`;
    if (!e) throw new Oops("That entry was not found.");
    await sql`insert into updates (my_entry_id, what, chosen_on, chosen_prec) values (${e.id}, ${what}, ${c.day}, ${c.prec})`;
    if (LABELS.includes(String(b.status ?? "-"))) await sql`update my_entries set status = ${String(b.status)} where id = ${e.id}`;
    return { ok: true };
  },
  async my_update_edit(b) {
    const m = await memberByKey(b.key);
    const what = cleanText(b.what, 6000);
    if (!what) throw new Oops("Please write the update.");
    const c = chosenDate(b.chosen_on, b.chosen_prec, false);
    await sql`update updates u set what = ${what}, chosen_on = ${c.day}, chosen_prec = ${c.prec}
      from my_entries e join my_prayers p on p.id = e.my_prayer_id where u.id = ${Number(b.id)} and u.my_entry_id = e.id and p.member_id = ${m.id}`;
    return { ok: true };
  },
  async my_update_delete(b) {
    const m = await memberByKey(b.key);
    await sql`delete from updates u using my_entries e, my_prayers p where u.id = ${Number(b.id)} and u.my_entry_id = e.id and p.id = e.my_prayer_id and p.member_id = ${m.id}`;
    return { ok: true };
  },

  // Move one of my entries (with its updates) to another of my prayers.
  async my_entry_move(b) {
    const m = await memberByKey(b.key);
    const [to] = await sql`select id from my_prayers where id = ${Number(b.prayer)} and member_id = ${m.id}`;
    if (!to) throw new Oops("That prayer was not found.");
    await sql`update my_entries e set my_prayer_id = ${to.id} from my_prayers p where e.id = ${Number(b.id)} and p.id = e.my_prayer_id and p.member_id = ${m.id}`;
    return { ok: true };
  },

  async my_entry_delete(b) {
    const m = await memberByKey(b.key);
    await sql`delete from my_entries e using my_prayers p where e.id = ${Number(b.id)} and p.id = e.my_prayer_id and p.member_id = ${m.id}`;
    return { ok: true };
  },

  async my_entry_rank(b) {
    const m = await memberByKey(b.key);
    const n = imp10(b.imp);
    await sql`update my_entries e set rank_log = e.rank_log || jsonb_build_array(jsonb_build_object('imp', e.imp, 'at', now())), imp = ${n}
      from my_prayers p where e.id = ${Number(b.id)} and p.id = e.my_prayer_id and p.member_id = ${m.id} and e.imp <> ${n}`;
    return { ok: true };
  },

  async admin_my_list(b) {
    await requireAdmin(b.token);
    return { prayers: await myPrayers(sql`true`) };
  },

  // ---------- Bible Questions
  async bq_me(b) {
    const m = await memberByKey(b.key);
    const threads = await sql`select t.qi, t.status, t.solid_at, t.waiting, coalesce((select json_agg(json_build_object('who', p.who, 'kind', p.kind, 'text', p.text,
        'verse_ref', p.verse_ref, 'verse_text', p.verse_text, 'status', p.status, 'at', p.created_at,
        'mentor_name', p.mentor_name, 'ai_help', p.ai_help) order by p.id)
        from bq_posts p where p.thread_id = t.id), '[]') as posts
      from bq_threads t where t.member_id = ${m.id}`;
    return { threads };
  },

  // A participant posts: a first answer, a comment (feedback), a new thought, or a question for the mentor.
  async bq_post(b) {
    const m = await memberByKey(b.key);
    const qi = Number(b.qi), text = cleanText(b.text, 6000);
    const kind = ["comment", "thought", "question"].includes(String(b.kind)) ? String(b.kind) : "answer";
    if (!(qi >= 0 && qi <= 11)) throw new Oops("That question was not found.");
    if (!text) throw new Oops("Please type something first.");
    const [t] = await sql`insert into bq_threads (member_id, qi) values (${m.id}, ${qi})
      on conflict (member_id, qi) do update set updated_at = now() returning id, status`;
    await sql`insert into bq_posts (thread_id, who, kind, text) values (${t.id}, 'youth', ${kind}, ${text})`;
    if (kind !== "comment") {
      // Solid is earned once and kept: new thoughts and questions never lower it.
      const st = t.status === "solid" || kind === "question" ? t.status : "pending";
      await sql`update bq_threads set status = ${st}, waiting = true, updated_at = now() where id = ${t.id}`;
    }
    return { ok: true };
  },

  async admin_bq_list(b) {
    await requireAdmin(b.token);
    return { threads: await bqList() };
  },

  async admin_bq_thread(b) {
    await requireAdmin(b.token);
    return await bqThread(Number(b.id));
  },

  async admin_bq_reply(b) {
    await requireAdmin(b.token);
    await bqReply(Number(b.id), b, "Coach Ty", null);
    return { ok: true };
  },

  // ---------- mentors (each has a personal link, like Prayer Partners)
  async admin_mentors(b) {
    await requireAdmin(b.token);
    return { mentors: await sql`select id, key, name, email, phone, created_at,
        (select count(*) from bq_posts p where p.mentor_name = mentors.name and p.who = 'mentor')::int as replies
      from mentors where removed_at is null order by name` };
  },

  async admin_mentor_add(b) {
    await requireAdmin(b.token);
    const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase() || null;
    if (name.length < 2) throw new Oops("Please type the mentor's first and last name.");
    if (email && !emailOk(email)) throw new Oops("Please check the email address, or leave it empty.");
    const [mt] = await sql`insert into mentors (name, email, phone) values (${name}, ${email}, ${clean(b.phone, 30)}) returning id, key, name`;
    return { mentor: mt };
  },

  async admin_mentor_remove(b) {
    await requireAdmin(b.token);
    await sql`update mentors set removed_at = now() where id = ${Number(b.id)}`;
    await sql`update bq_threads set claimed_by = null, claimed_at = null where claimed_by = ${Number(b.id)}`;
    return { ok: true };
  },

  async mentor_me(b) {
    const mt = await mentorByKey(b.m);
    return { name: mt.name };
  },

  async mentor_bq_list(b) {
    await mentorByKey(b.m);
    return { threads: await bqList() };
  },

  async mentor_bq_thread(b) {
    await mentorByKey(b.m);
    return await bqThread(Number(b.id));
  },

  async mentor_bq_claim(b) {
    const mt = await mentorByKey(b.m);
    const id = Number(b.id);
    if (b.release) await sql`update bq_threads set claimed_by = null, claimed_at = null where id = ${id} and claimed_by = ${mt.id}`;
    else {
      const [t] = await sql`update bq_threads set claimed_by = ${mt.id}, claimed_at = now() where id = ${id} and (claimed_by is null or claimed_by = ${mt.id}) returning id`;
      if (!t) throw new Oops("Another mentor is already answering this one.");
    }
    return { ok: true };
  },

  async mentor_bq_reply(b) {
    const mt = await mentorByKey(b.m);
    await bqReply(Number(b.id), b, mt.name, mt.id);
    return { ok: true };
  },

  // ---------- prayer requests and their stories
  async admin_prayers(b) {
    await requireAdmin(b.token);
    return { prayers: await sql`select p.id, p.title, p.request, coalesce(p.last_sent_at, p.sent_at) as sent_at, p.imp, p.top_spot, ${LABEL} as status, ${PKEYS},
        (select count(*) from entries e where e.prayer_id = p.id)::int as entries
      from prayers p where p.sent_at is not null order by p.imp desc, p.sent_at desc, p.id desc` };
  },

  async admin_prayer(b) {
    await requireAdmin(b.token);
    const id = Number(b.id);
    const [p] = await sql`select p.id, p.title, p.req_entry_id, p.req_update_id, p.thanks, p.protection, p.request, p.verse, p.sent_at, p.imp, p.top_spot, p.rank_log, ${LABEL} as status,
        (select count(*) from prayers where imp = 10 and sent_at is not null)::int as tens
      from prayers p where p.id = ${id}`;
    if (!p) throw new Oops("That prayer was not found.");
    const entries = await sql`select e.id, e.happened_on::text as happened_on, e.date_prec, e.what, e.imp, e.rank_log, e.kind, e.status, e.who, e.place, e.value, e.share,
        e.created_at, ${UPD("entry_id")} as updates
      from entries e where e.prayer_id = ${id} order by e.happened_on, e.id`;
    // Each sending, with how many prayed for it.
    const sends = [{ round: 1, sent_at: p.sent_at, ...(await coverage(id, 1)) }];
    for (const s of await sql`select round, sent_at from prayer_sends where prayer_id = ${id} and sent_at is not null order by round`)
      sends.push({ round: s.round, sent_at: s.sent_at, ...(await coverage(id, s.round)) });
    const pending = await sql`select id, send_at, request is not null as fresh from prayer_sends where prayer_id = ${id} and sent_at is null order by round`;
    // How many prayers were prayed between each entry and the one before it (group and personal together).
    const times = (await sql`select (opened_at at time zone ${TZ})::date::text as d from opens where prayer_id = ${id}
      union all select (opened_at at time zone ${TZ})::date::text from personal_sends where prayer_id = ${id} and opened_at is not null`).map((r) => r.d as string);
    let prev = "";
    const ents = entries.map((e) => { const n = times.filter((d) => d > prev && d <= e.happened_on).length; prev = e.happened_on; return { ...e, prayed_before: n }; });
    const sinceLast = times.filter((d) => d > prev).length;
    return { prayer: p, entries: ents, sends, pending, totals: await prayerTotals(id), sinceLast, ...(await coverage(id)) };
  },

  async admin_resend(b) {
    await requireAdmin(b.token);
    const id = Number(b.id);
    const [p] = await sql`select id from prayers where id = ${id} and sent_at is not null`;
    if (!p) throw new Oops("That prayer was not found.");
    const [w] = await sql`select count(*)::int as n from prayer_sends where prayer_id = ${id} and sent_at is null`;
    if (w.n) throw new Oops("This prayer is already scheduled to be sent again.");
    const when = b.send_at ? new Date(String(b.send_at)) : new Date();
    if (isNaN(when.getTime())) throw new Oops("Please check the date and time.");
    const eSub = clean(b.email_subject, 150), eText = cleanText(b.email_text, 3000);
    const [s] = await sql`insert into prayer_sends (prayer_id, round, send_at, email_subject, email_text)
      values (${id}, (select coalesce(max(round), 1) + 1 from prayer_sends where prayer_id = ${id}), ${when}, ${eSub}, ${eText}) returning id`;
    if (when.getTime() <= Date.now() + 60000) return { sent: await sendAgain(s.id) };
    return { scheduled: when.toISOString() };
  },

  async admin_resend_cancel(b) {
    await requireAdmin(b.token);
    await sql`delete from prayer_sends where id = ${Number(b.id)} and sent_at is null`;
    return { ok: true };
  },

  // Top 5: Coach Ty picks up to five prayer requests (spots 1 to 5) that are listed first for Prayer Partners.
  // Putting a prayer in a spot that is taken moves the other prayer out of the Top 5.
  async admin_prayer_top(b) {
    await requireAdmin(b.token);
    const id = Number(b.id), n = Number(b.spot);
    const spot = Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
    await sql.begin(async (t) => {
      await t`update prayers set top_spot = null where id = ${id}`;
      if (spot) {
        await t`update prayers set top_spot = null where top_spot = ${spot}`;
        await t`update prayers set top_spot = ${spot} where id = ${id} and sent_at is not null`;
      }
    });
    return { ok: true };
  },

  async admin_prayer_rank(b) {
    await requireAdmin(b.token);
    const n = imp10(b.imp);
    await sql`update prayers set rank_log = rank_log || jsonb_build_array(jsonb_build_object('imp', imp, 'at', now())), imp = ${n}
      where id = ${Number(b.id)} and imp <> ${n}`;
    return { ok: true };
  },

  async admin_entry_add(b) {
    await requireAdmin(b.token);
    const pid = Number(b.prayer), f = entryFields(b);
    const [p] = await sql`select id from prayers where id = ${pid}`;
    if (!p) throw new Oops("That prayer was not found.");
    const [e] = await sql`insert into entries (prayer_id, happened_on, date_prec, what, imp, kind, status, who, place, value, share)
      values (${pid}, ${f.day}, ${f.prec}, ${f.what}, ${imp10(b.imp)}, ${f.kind}, ${f.status}, ${f.who}, ${f.place}, ${clean(b.value, 40)}, ${b.share !== false})
      returning id`;
    return { id: e.id };
  },

  // Coach Ty can fix a prayer's words. Emails already sent stay as they were; the app shows the new words.
  async admin_prayer_edit(b) {
    await requireAdmin(b.token);
    const request = cleanText(b.request, 3000);
    if (!request) throw new Oops("Part 3, the specific request, cannot be empty.");
    const id = Number(b.id);
    const [old] = await sql`select request, title, req_entry_id, req_update_id from prayers where id = ${id}`;
    if (!old) throw new Oops("That prayer was not found.");
    const title = b.title === undefined ? old.title : (clean(b.title, 120) || short(request, 60));
    await sql`update prayers set title = ${title}, thanks = ${cleanText(b.thanks, 3000)}, protection = ${cleanText(b.protection, 3000)},
      request = ${request}, verse = ${cleanText(b.verse, 600)} where id = ${id}`;
    // Fixing part 3 also fixes the entry (or update) that holds it, if it still has the old words.
    if (request !== old.request) {
      if (old.req_update_id) await sql`update updates set what = ${request} where id = ${old.req_update_id} and what = ${old.request}`;
      else if (old.req_entry_id) await sql`update entries set what = ${request} where id = ${old.req_entry_id} and what = ${old.request}`;
    }
    return { ok: true };
  },

  async admin_entry_edit(b) {
    await requireAdmin(b.token);
    const f = entryFields(b);
    await sql`update entries set happened_on = ${f.day}, date_prec = ${f.prec}, what = ${f.what}, kind = ${f.kind}, status = ${f.status},
      who = ${f.who}, place = ${f.place}, value = ${clean(b.value, 40)}, share = ${b.share !== false}
      where id = ${Number(b.id)}`;
    return { ok: true };
  },

  // Move an entry (with its updates) to another prayer request.
  async admin_entry_move(b) {
    await requireAdmin(b.token);
    const [p] = await sql`select id from prayers where id = ${Number(b.prayer)}`;
    if (!p) throw new Oops("That prayer request was not found.");
    await sql`update prayers set req_entry_id = null, req_update_id = null where req_entry_id = ${Number(b.id)} and id <> ${p.id}`;
    await sql`update entries set prayer_id = ${p.id} where id = ${Number(b.id)}`;
    return { ok: true };
  },

  // Updates inside Coach Ty's entries.
  async admin_update_add(b) {
    await requireAdmin(b.token);
    const what = cleanText(b.what, 6000);
    if (!what) throw new Oops("Please write the update.");
    const c = chosenDate(b.chosen_on, b.chosen_prec, false);
    const [e] = await sql`select id from entries where id = ${Number(b.entry)}`;
    if (!e) throw new Oops("That entry was not found.");
    await sql`insert into updates (entry_id, what, chosen_on, chosen_prec) values (${e.id}, ${what}, ${c.day}, ${c.prec})`;
    if (LABELS.includes(String(b.status ?? "-"))) await sql`update entries set status = ${String(b.status)} where id = ${e.id}`;
    return { ok: true };
  },
  async admin_update_edit(b) {
    await requireAdmin(b.token);
    const what = cleanText(b.what, 6000);
    if (!what) throw new Oops("Please write the update.");
    const c = chosenDate(b.chosen_on, b.chosen_prec, false);
    await sql`update updates set what = ${what}, chosen_on = ${c.day}, chosen_prec = ${c.prec} where id = ${Number(b.id)} and entry_id is not null`;
    return { ok: true };
  },
  async admin_update_delete(b) {
    await requireAdmin(b.token);
    await sql`delete from updates where id = ${Number(b.id)} and entry_id is not null`;
    return { ok: true };
  },

  async admin_entry_delete(b) {
    await requireAdmin(b.token);
    await sql`delete from entries where id = ${Number(b.id)}`;
    return { ok: true };
  },

  async admin_entry_rank(b) {
    await requireAdmin(b.token);
    const n = imp10(b.imp);
    await sql`update entries set rank_log = rank_log || jsonb_build_array(jsonb_build_object('imp', imp, 'at', now())), imp = ${n}
      where id = ${Number(b.id)} and imp <> ${n}`;
    return { ok: true };
  },

  async admin_reports(b) {
    await requireAdmin(b.token);
    const prayers = (await sql`select id, request, sent_at from prayers where sent_at is not null order by sent_at desc, id desc`)
      .map((p) => ({ id: p.id, title: short(p.request, 45), sent_at: p.sent_at }));
    const pid = Number(b.prayer) || prayers[0]?.id;
    if (!pid) return { prayers: [], rows: [], quiet: [], big: null };
    const rows = await teamRows(pid);
    const last4 = prayers.slice(0, 4).map((p) => p.id);
    const quiet = last4.length >= 2 ? await sql`select m.name, coalesce(t.name, 'No location team') as loc from members m
        left join teams t on t.id = m.loc_team
        where m.left_at is null and m.email is not null and m.joined_at < (select min(sent_at) from prayers where id = any(${last4}))
        and not exists (select 1 from opens o where o.member_id = m.id and o.prayer_id = any(${last4}))
        order by m.name` : [];
    const [big] = await sql`select (select count(*) from members where left_at is null)::int as total,
        (select count(*) from members where left_at is null and joined_at > now() - interval '30 days')::int as new30,
        (select count(*) from opens)::int as opens`;
    return { prayers, prayer: pid, rows, quiet, big, cov: await coverage(pid) };
  },

  async admin_team(b) {
    await requireAdmin(b.token);
    const pid = Number(b.prayer), tid = Number(b.team);
    const [t] = await sql`select id, name from teams where id = ${tid}`;
    const last10 = (await sql`select id from prayers where sent_at is not null order by sent_at desc, id desc limit 10`).map((r) => r.id);
    const people = await sql`select m.name, o.opened_at,
        (select count(distinct x.prayer_id) from opens x where x.member_id = m.id and x.prayer_id = any(${last10}))::int as last10
      from members m left join opens o on o.member_id = m.id and o.prayer_id = ${pid} and o.round = ${curRound(pid)}
      where m.left_at is null and (m.loc_team = ${tid} or m.ent_team = ${tid} or m.part_team = ${tid} or m.voc_team = ${tid})
      order by o.opened_at nulls last, m.name`;
    const [p] = await sql`select request from prayers where id = ${pid}`;
    return { team: t?.name, title: p ? short(p.request) : "", people, of: last10.length };
  },

  async admin_members(b) {
    await requireAdmin(b.token);
    const last10 = (await sql`select id from prayers where sent_at is not null order by sent_at desc, id desc limit 10`).map((r) => r.id);
    const members = await sql`select m.id, m.name, m.email, m.phone, m.parent_ok_at, m.parent_ok_note, m.joined_at, m.loc_team, m.ent_team, m.part_team, m.voc_team,
        l.name as loc, e.name as ent, p.name as part, v.name as voc,
        (select count(distinct x.prayer_id) from opens x where x.member_id = m.id and x.prayer_id = any(${last10}))::int as last10
      from members m left join teams l on l.id = m.loc_team left join teams e on e.id = m.ent_team left join teams p on p.id = m.part_team left join teams v on v.id = m.voc_team
      where m.left_at is null order by lower(regexp_replace(trim(m.name), '^.*[[:space:]]', '')), lower(m.name)`;
    return { members, of: last10.length };
  },

  async admin_personal_send(b) {
    await requireAdmin(b.token);
    const id = Number(b.prayer);
    const [p] = await sql`select id from prayers where id = ${id} and sent_at is not null`;
    if (!p) throw new Oops("Please choose a prayer request that has already been sent.");
    const byText = b.via === "text";
    const email = clean(b.email, 120).toLowerCase() || null;
    if (email && !emailOk(email)) throw new Oops("Please check the email address, or leave it empty.");
    if (!email && !byText) throw new Oops("Please type the email address, or use Text it from my phone.");
    const phone = clean(b.phone, 30);
    // Is this person already saved? By email first, then by phone number.
    let [m] = email ? await sql`select id, name, left_at, email from members where email = ${email}` : [];
    if (!m && phone) [m] = await sql`select id, name, left_at, email from members where phone = ${phone} and phone <> ''`;
    if (m && m.left_at) throw new Oops(`${m.name} left the Shield Team, so Prayer Shield cannot send them prayers.`);
    if (email && !byText) {
      const [no] = await sql`select at from no_email where email = ${email}`;
      if (no) throw new Oops("This person asked not to receive emails from Prayer Shield, so it cannot email them.");
    }
    const name = m ? m.name : clean(b.name, 80);
    if (!m && name.length < 2) throw new Oops("Please type the person's first and last name.");
    if (!m && email && !byText) {
      const [last] = await sql`select sent_at from personal_sends where email = ${email} and invite and opened_at is null and sent_at is not null and via = 'email' order by sent_at desc limit 1`;
      if (last && Date.now() - new Date(last.sent_at).getTime() < GAP_DAYS * 86400000) {
        const ok = new Date(new Date(last.sent_at).getTime() + GAP_DAYS * 86400000);
        const day = (d: Date) => d.toLocaleDateString("en-US", { timeZone: TZ, month: "long", day: "numeric" });
        throw new Oops(`This person was sent a prayer on ${day(new Date(last.sent_at))} and has not opened it yet. So no one feels pestered, you can send them another prayer starting ${day(ok)}.`);
      }
    }
    // A saved person who was missing an email or phone gets it added now, on their same record.
    if (m && email && !m.email) await sql`update members set email = ${email} where id = ${m.id}`;
    if (m && phone) await sql`update members set phone = ${phone} where id = ${m.id} and phone = ''`;
    const loc = m ? null : await teamOk(b.loc, "loc"), ent = m ? null : await teamOk(b.ent, "ent"), part = m ? null : await teamOk(b.part, "part"), voc = m ? null : await teamOk(b.voc, "voc");
    const [ps] = await sql`insert into personal_sends (prayer_id, invite, name, email, phone, via, loc_team, ent_team, part_team, voc_team, member_id, email_subject, email_text, sent_at)
      values (${id}, ${!m}, ${name}, ${email}, ${phone}, ${byText ? "text" : "email"}, ${loc}, ${ent}, ${part}, ${voc}, ${m ? m.id : null},
        ${clean(b.email_subject, 150)}, ${cleanText(b.email_text, 3000)}, now())
      returning key, name, email, email_subject, email_text`;
    const base = b.practice ? SITE + "/test" : SITE;   // from the practice admin, the link opens the practice app
    if (byText) return { ok: true, invite: !m, name, link: `${base}/?s=${ps.key}` };
    const n = await emailPersonal(ps as never, false, base);
    if (!n) throw new Oops("The email could not be sent. Please check Email History.");
    return { ok: true, invite: !m, name };
  },

  // Coach Ty adds or fixes a person's details. Their personal link stays the same.
  async admin_member_edit(b) {
    await requireAdmin(b.token);
    const [m] = await sql`select id, voc_team from members where id = ${clean(b.id, 40)}`;
    if (!m) throw new Oops("That person could not be found.");
    const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase() || null, phone = clean(b.phone, 30);
    if (name.length < 2) throw new Oops("Please type the first and last name.");
    if (email && !emailOk(email)) throw new Oops("Please check the email address, or leave it empty.");
    if (email) {
      const [other] = await sql`select name from members where email = ${email} and id <> ${m.id}`;
      if (other) throw new Oops(`That email is already saved for ${other.name}.`);
    }
    const loc = await teamOk(b.loc, "loc"), ent = await teamOk(b.ent, "ent"), part = await teamOk(b.part, "part");
    const voc = b.voc === undefined ? m.voc_team : await teamOk(b.voc, "voc");   // older pages do not send it
    await sql`update members set name = ${name}, email = ${email}, phone = ${phone}, loc_team = ${loc}, ent_team = ${ent}, part_team = ${part}, voc_team = ${voc} where id = ${m.id}`;
    if (b.parent_ok !== undefined) await sql`update members set parent_ok_at = case when ${!!b.parent_ok} then coalesce(parent_ok_at, now()) else null end,
      parent_ok_note = ${clean(b.parent_ok_note, 200)} where id = ${m.id}`;
    if (email) await sql`delete from no_email where email = ${email}`;
    return { ok: true };
  },

  // Invitation results: each person sent a prayer before they were a Prayer Partner.
  async admin_invites(b) {
    await requireAdmin(b.token);
    const rows = await sql`select distinct on (coalesce(s.email, s.member_id::text, s.key)) coalesce(s.email, '') as email, s.name, s.via, s.sent_at, s.reminded_at,
        (select max(x.sent_at) from personal_sends x where x.email = s.email and x.invite) as last_sent,
        (select count(*) from personal_sends x where x.email = s.email and x.invite)::int as times,
        m.joined_at, m.left_at, (n.email is not null) as said_no
      from personal_sends s left join members m on m.id = s.member_id or (s.email is not null and m.email = s.email)
        left join no_email n on n.email = s.email
      where s.invite and s.sent_at is not null order by coalesce(s.email, s.member_id::text, s.key), s.sent_at`;
    // Email problems (typos, full mailboxes that bounce, spam reports) come from Brevo.
    const problems = new Map<string, string>();
    const key = env("BREVO_API_KEY");
    if (key) {
      try {
        const r = await fetch("https://api.brevo.com/v3/smtp/blockedContacts?limit=100&sort=desc", { headers: { "api-key": key, accept: "application/json" } });
        if (r.ok) for (const c of (await r.json()).contacts ?? []) problems.set(String(c.email).toLowerCase(), c.reason?.message || c.reason?.code || "Email problem");
      } catch (_) { /* the page still works without this */ }
    }
    const people = rows.map((r) => {
      const problem = problems.get(r.email) || "";
      const status = r.said_no || r.left_at ? "no" : r.joined_at ? "joined" : problem ? "problem" : "waiting";
      return { name: r.name, email: r.email, via: r.via, first_sent: r.sent_at, last_sent: r.last_sent, times: Math.max(1, r.times), reminded_at: r.reminded_at, joined_at: r.joined_at, status, problem };
    });
    return { people };
  },

  async admin_remove(b) {
    await requireAdmin(b.token);
    await sql`update members set left_at = now() where id = ${clean(b.id, 60)}`;
    return { ok: true };
  },

  async admin_add_member(b) {
    await requireAdmin(b.token);
    const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase();
    if (name.length < 2 || !emailOk(email)) throw new Oops("Please check the name and email.");
    const loc = await teamOk(b.loc, "loc"), ent = await teamOk(b.ent, "ent"), part = await teamOk(b.part, "part");
    const [old] = await sql`select key, name, email, left_at from members where email = ${email}`;
    if (old && !old.left_at) throw new Oops("That email is already on the Shield Team.");
    const [m] = old
      ? await sql`update members set left_at = null, name = ${name}, loc_team = ${loc}, ent_team = ${ent}, part_team = ${part} where email = ${email} returning key, name, email`
      : await sql`insert into members (name, email, loc_team, ent_team, part_team, joined_via) values (${name}, ${email}, ${loc}, ${ent}, ${part}, 'added by Coach Ty') returning key, name, email`;
    const subject = clean(b.email_subject, 150) || USUAL.inviteSubject;
    const html = emailHtml({
      heading: esc(subject),
      text: emailWords(cleanText(b.email_text, 3000) || USUAL.inviteText),
      button: "Open Prayer Shield",
      link: "{{ params.link }}",
    });
    await sendEmails("invite", subject, html, [{ email: m.email, name: m.name, params: personal(m as { key: string }) }]);
    return { ok: true };
  },

  async admin_teams(b) {
    await requireAdmin(b.token);
    const rows = await sql`select t.id, t.grp, t.name, t.slug,
        (select count(*) from members m where m.left_at is null and (m.loc_team = t.id or m.ent_team = t.id or m.part_team = t.id or m.voc_team = t.id))::int as size
      from teams t order by t.grp, (t.slug = 'other'), lower(t.name)`;
    return { teams: rows, site: SITE };
  },

  async admin_team_add(b) {
    await requireAdmin(b.token);
    const name = clean(b.name, 80), grp = clean(b.grp, 4);
    if (!name || !["loc", "ent", "part", "voc"].includes(grp)) throw new Oops("Please type a team name.");
    let slug = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "team";
    const [dupe] = await sql`select 1 from teams where slug = ${slug}`;
    if (dupe) slug += "-" + hex(2);
    await sql`insert into teams (grp, name, slug, sort) values (${grp}, ${name}, ${slug}, ${grp === "loc" ? 500 : 100})`;
    return { ok: true };
  },

  // An email update (not a prayer) to everyone, or to one or more teams. Someone on two of the
  // chosen teams receives it once. With count_only, it only says how many people would receive it.
  async admin_message(b) {
    await requireAdmin(b.token);
    const everyone = b.team === "all" || b.teams === "all";
    const ids: number[] = everyone ? [] : Array.isArray(b.teams) ? b.teams.map(Number).filter((x: number) => x > 0) : [Number(b.team)].filter((x) => x > 0);
    if (!everyone && !ids.length) throw new Oops("Please choose at least one team.");
    const ms = everyone
      ? await sql`select key, name, email from members where left_at is null and email is not null`
      : await sql`select key, name, email from members where left_at is null and email is not null
          and (loc_team = any(${ids}::int[]) or ent_team = any(${ids}::int[]) or part_team = any(${ids}::int[]) or voc_team = any(${ids}::int[]))`;
    if (b.count_only) return { count: ms.length };
    const text = cleanText(b.body, 4000);
    if (!text) throw new Oops("Please type your update.");
    const names = everyone ? [] : (await sql`select name from teams where id = any(${ids}::int[]) order by lower(name)`).map((t) => t.name as string);
    const list = names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    const subject = clean(b.subject, 150) || (everyone ? "News for the Shield Team" : `News for the ${list} team${names.length > 1 ? "s" : ""}`);
    const html = emailHtml({
      heading: esc(subject),
      text: esc(text).replace(/\n/g, "<br>"),
      button: "Open Prayer Shield",
      link: "{{ params.link }}",
    });
    const n = await sendEmails("team message", subject, html,
      ms.map((m) => ({ email: m.email, name: m.name, params: personal(m as { key: string }) })));
    return { sent: n };
  },

  async admin_email_log(b) {
    await requireAdmin(b.token);
    return { log: await sql`select at, kind, recipients, subject, ok, detail from email_log order by id desc limit 30` };
  },

  // ---------- scheduled job (runs every 10 minutes)
  async tick(b) {
    if (!env("TICK_SECRET") || clean(b.secret, 100) !== env("TICK_SECRET")) throw new Oops("Not allowed.");
    const due = await sql`select id from prayers where sent_at is null and send_at <= now() order by send_at`;
    for (const p of due) await sendPrayer(p.id);
    const s2 = await sql`select id from prayers where sent_at is not null and not summary2_sent
      and now() >= ((date_trunc('day', sent_at at time zone ${TZ}) + interval '1 day 7 hours') at time zone ${TZ})`;
    for (const p of s2) {
      await sql`update prayers set summary2_sent = true, summary1_sent = true where id = ${p.id}`;
      await summaryEmail(p.id, "Final count, the next morning");
    }
    const s1 = await sql`select id from prayers where sent_at is not null and not summary1_sent and sent_at <= now() - interval '3 hours'`;
    for (const p of s1) {
      await sql`update prayers set summary1_sent = true where id = ${p.id}`;
      await summaryEmail(p.id, "Three hours after sending");
    }
    const againDue = await sql`select id from prayer_sends where sent_at is null and send_at <= now() order by send_at`;
    for (const s of againDue) await sendAgain(s.id);
    // One gentle reminder, a week after an invitation that was not opened.
    const remind = await sql`select s.id, s.key, s.name, s.email, s.email_subject, s.email_text from personal_sends s
      where s.invite and s.sent_at < now() - interval '7 days' and s.sent_at > now() - interval '30 days'
        and s.opened_at is null and s.reminded_at is null
        and s.email is not null and not exists (select 1 from members m where m.email = s.email)
        and not exists (select 1 from no_email n where n.email = s.email)
        and not exists (select 1 from personal_sends x where x.email = s.email and x.id <> s.id and x.sent_at > s.sent_at)
      limit 50`;
    for (const r of remind) { await sql`update personal_sends set reminded_at = now() where id = ${r.id}`; await emailPersonal(r as never, true); }
    const a2 = await sql`select id, prayer_id, round from prayer_sends where sent_at is not null and not summary2_sent
      and now() >= ((date_trunc('day', sent_at at time zone ${TZ}) + interval '1 day 7 hours') at time zone ${TZ})`;
    for (const s of a2) {
      await sql`update prayer_sends set summary2_sent = true, summary1_sent = true where id = ${s.id}`;
      await summaryEmail(s.prayer_id, "Sent again: final count, the next morning", s.round);
    }
    const a1 = await sql`select id, prayer_id, round from prayer_sends where sent_at is not null and not summary1_sent and sent_at <= now() - interval '3 hours'`;
    for (const s of a1) {
      await sql`update prayer_sends set summary1_sent = true where id = ${s.id}`;
      await summaryEmail(s.prayer_id, "Sent again: three hours after sending", s.round);
    }
    return { sent: due.length + againDue.length, summaries: s1.length + s2.length + a1.length + a2.length };
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Prayer Shield is running." }, 200);
  try {
    const b = await req.json().catch(() => ({}));
    const fn = actions[clean(b.action, 40)];
    if (!fn) return json({ error: "Unknown request." }, 400);
    return json(await fn(b));
  } catch (e) {
    if (e instanceof Oops) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: "Something went wrong. Please try again in a minute." }, 500);
  }
});
