// CoreFire Prayer Shield: shared look for prayer requests and their stories.
// Used by the Prayer Partner page (index.html) and the admin page (admin.html).
// Three levels: a prayer request (its title) → entries (the story of this prayer) → updates (dated additions inside an entry).
(function(){
const PS = window.PS = {};
const esc = PS.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
PS.STATUS = {answered:'Answered', progress:'In Progress', differently:'Answered Differently'};
PS.KIND = {good:'🔥 Good news', hard:'🛡️ A hard moment', note:'📌 Update'};
PS.VALUES = ['Community','Integrity','Intelligence','Skills','Wellness'];
PS.ORDNAME = {old:'oldest first', new:'newest first', imp:'most important first'};
const fmt = PS.fmt = d => new Date(d).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
const fmtS = PS.fmtS = d => new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const THIS_YEAR = new Date().getFullYear();
// A date shown the way it was chosen: a full day, a month and year, or a year only.
const fmtD = PS.fmtD = (d, prec, long) => {
  d = new Date(d);
  if (prec === 'year') return String(d.getFullYear());
  if (prec === 'month') return d.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  return long ? `${fmt(d)}, ${d.getFullYear()}` : d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
};
// Short date for lists: the year is added only when it is not this year.
const fmtL = PS.fmtL = d => { d = new Date(d); return d.getFullYear() === THIS_YEAR ? fmtS(d) : d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}); };
PS.EASY_CREDIT = 'Scripture quotations are from the EasyEnglish Bible Copyright © MissionAssist 2018, 2024 – UK Charitable Incorporated Organisation 1162807. Used by permission. All rights reserved.';
PS.short = (s, n=60) => s.length > n ? s.slice(0, n-1).trim() + '…' : s;
PS.title = p => p.title || PS.short(p.request || '', 60);
PS.badgeS = s => s && PS.STATUS[s] ? `<span class="badge b-${s}">${PS.STATUS[s]}</span>` : '';
// Importance 1 shows as a dash: no score needed (it still sorts last, by date).
const impN = PS.impN = n => n <= 1 ? '–' : String(n);
PS.impLabel = n => n <= 1 ? 'Importance: –' : `Importance: ${n} of 10`;
const impDot = PS.impDot = n => `<span class="imp i${n}" aria-label="${n <= 1 ? 'No importance score' : `Importance ${n} of 10`}">${impN(n)}</span>`;
const day = s => new Date(String(s).slice(0,10) + 'T12:00:00');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Turn the server's answer into the shape the pages use, with the sorting keys:
//   Newest = the most recent activity (an entry's date, or the day an update was added).
//   Oldest = the oldest date anyone chose (an entry's date, or a chosen date in an update).
PS.norm = p => {
  p.date = new Date(p.sent_at);
  p.rankLog = (p.rank_log || []).map(r => ({imp:r.imp, date:new Date(r.at)}));
  p.entries = (p.entries || []).map(e => {
    const x = {...e, date: day(e.happened_on), prec: e.date_prec || 'day', where: e.place || '', share: e.share !== false,
      rankLog: (e.rank_log || []).map(r => ({imp:r.imp, date:new Date(r.at)}))};
    x.updates = (e.updates || []).map(u => ({...u, made: new Date(u.created_at), chosen: u.chosen_on ? day(u.chosen_on) : null, prec: u.chosen_prec || 'day'}))
      .map(u => ({...u, when: u.chosen || u.made})).sort((a,b) => a.when - b.when || a.id - b.id);
    x.newKey = new Date(Math.max(x.date, ...x.updates.map(u => u.made)));
    x.oldKey = new Date(Math.min(x.date, ...x.updates.filter(u => u.chosen).map(u => u.chosen)));
    return x;
  });
  if (p.new_at){ p.newKey = day(p.new_at); p.oldKey = day(p.old_at || p.new_at); }
  else {
    p.newKey = new Date(Math.max(p.date, ...p.entries.map(e => e.newKey)));
    p.oldKey = p.entries.length ? new Date(Math.min(...p.entries.map(e => e.oldKey))) : p.date;
  }
  if (p.answered == null) p.answered = p.entries.filter(e => e.status === 'answered' || e.status === 'differently').length;
  return p;
};

// Oldest, Newest, Most important (ties: most recent first). Works for prayer requests and for entries.
PS.sortBy = (list, order) => {
  const l = list.slice(), nk = x => x.newKey || x.date, ok = x => x.oldKey || x.date;
  if (order === 'imp') return l.sort((a,b) => b.imp - a.imp || nk(b) - nk(a) || b.id - a.id);
  if (order === 'new') return l.sort((a,b) => nk(b) - nk(a) || b.id - a.id);
  return l.sort((a,b) => ok(a) - ok(b) || a.id - b.id);
};
PS.chips = (cur, attr) => `<div class="chips" role="group" aria-label="Order">${[['old','Oldest'],['new','Newest'],['imp','Most important']].map(([k,t]) => `<button class="chip" ${attr}="${k}" aria-pressed="${cur===k}">${t}</button>`).join('')}</div>`;

// The three parts of a prayer. "extra" goes right under part 3 (its label and details).
PS.prayerBody = (p, extra) => `${p.thanks ? `<p>${esc(p.thanks)}</p>` : ''}${p.protection ? `<p>${esc(p.protection)}</p>` : ''}<p class="req3">${esc(p.request)}</p>${extra || ''}<p>In Jesus’ name, Amen.</p>${p.verse ? `<p class="verse">${esc(p.verse)}</p>${/EasyEnglish/.test(p.verse) ? `<p class="small muted">${esc(PS.EASY_CREDIT)}</p>` : ''}` : ''}`;
// The label and details of the entry that holds part 3.
PS.reqExtra = p => {
  const e = (p.entries || []).find(x => x.id === p.req_entry_id);
  if (!e) return '';
  const d = [['Who', e.who], ['Where', e.where]].filter(x => x[1]);
  return `${e.status && e.status !== 'same' ? `<p style="margin:0 0 10px">${PS.badgeS(e.status)}</p>` : ''}${d.length ? `<dl class="dets">${d.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>` : ''}`;
};

// One prayer request in a list: importance circle, the title, then the latest date, entries, and answered.
PS.plItem = x => { const n = x.entries.length;
  return `<li><button data-id="${x.id}" class="prow">${impDot(x.imp)}<span class="pcol"><span class="clamp2 ptl">${esc(PS.title(x))}</span>
  <span class="meta"><span>${esc(fmtL(x.newKey || x.date))}</span><span>· ${plural(n, 'entry', 'entries')}</span>${x.answered ? `<span>· ${x.answered} answered</span>` : ''}</span></span></button></li>`; };

// "History of this prayer" box: the top entries in the chosen order (four for Prayer Partners, five in the admin).
// Prayer Partners see the date and the number of updates; the Good news / Update label shows when they open the entry.
PS.storyHTML = (p, order, admin) => {
  const list = PS.sortBy(p.entries, order), n = admin ? 5 : 4;
  return `<div class="storyhd"><h3>History of this prayer</h3><span class="muted small">${plural(list.length, 'entry', 'entries')}</span></div>
    ${PS.chips(order, 'data-o')}
    ${admin ? `<button class="pri" data-add="1" style="width:100%;margin:6px 0 4px">+ Add an entry</button>` : ''}
    <ul class="ents">${list.slice(0, n).map(e => `<li><button data-e="${e.id}">${impDot(e.imp)}<span class="et"><span class="l1">${esc(fmtD(e.date, e.prec))}${admin ? ` · ${PS.KIND[e.kind]}` : ''}${e.updates.length ? ` · ${plural(e.updates.length, 'update', 'updates')}` : ''}${admin && !e.share ? ' · 🔒' : ''}</span><span class="l2">${e.status && e.status !== 'same' ? `<span class="dot d-${e.status}" title="${PS.STATUS[e.status]}"></span>` : ''}${esc(e.what.split('\n')[0])}</span></span></button></li>`).join('') || '<li class="muted" style="padding:12px 0">No entries yet.</li>'}</ul>
    ${list.length > n ? `<button class="sec" data-all="1" style="width:100%;margin-top:8px">See all ${list.length} entries</button>` : ''}`;
};

// The updates inside one entry. Long lists show the two most recent first, with a button for the earlier ones.
const SPAN = {day:2, month:33, year:368};
const lookingBack = u => (u.made - u.chosen) / 86400000 > SPAN[u.prec || 'day'];
const updHTML = (u, tools) => { const long = u.what.length > 450;
  return `<div class="up"><div class="upd">${u.chosen ? `📅 ${esc(fmtD(u.chosen, u.prec))}${lookingBack(u) ? ` <span class="muted">· looking back, added ${esc(fmtL(u.made))}</span>` : ''}` : esc(fmtD(u.made, 'day'))}</div>
    <p class="${long ? 'clampL' : ''}">${esc(u.what).replace(/\n/g,'<br>')}</p>${long ? `<button class="linkb" data-more="1">Read more ↓</button>` : ''}
    ${tools ? `<button class="linkb" data-uedit="${u.id}">✎ Edit this update</button>` : ''}</div>`; };
// Updates inside an entry are listed newest first (by their date), so the latest news is on top.
PS.updatesHTML = (e, tools) => {
  const u = e.updates.slice().reverse(); if (!u.length) return '';
  const first = u.slice(0, 2), rest = u.slice(2);
  return `<div class="ups"><div class="upsh">${plural(u.length, 'update', 'updates')}</div>
    ${first.map(x => updHTML(x, tools)).join('')}
    ${rest.length ? `<button class="sec upbtn" data-ups="${rest.length}">Show ${plural(rest.length, 'earlier update', 'earlier updates')} ↓</button><div class="hide">${rest.map(x => updHTML(x, tools)).join('')}</div>
    <button class="sec upbtn hide" data-upsless="1">Show fewer updates ↑</button>` : ''}</div>`;
};

// An entry's first line, when followed by a blank line and short, is its title (shown in bold).
const BQ_MARK = /\n*\[\[Bible Questions\]\]\n*/;
const entryText = w => { w = w.replace(BQ_MARK, '\n').trim(); const m = w.match(/^([^\n]{1,90})\n\n([\s\S]*)$/); return m ? `<strong>${esc(m[1])}</strong><br><br>${esc(m[2]).replace(/\n/g,'<br>')}` : esc(w).replace(/\n/g,'<br>'); };
// One entry, as it looks in the full list. tools: 'admin' or 'mine' adds the buttons to add an update and edit.
PS.entryBlock = (e, admin, rankButtons, clampLong, mine, tools) => {
  const hist = e.rankLog.length ? `<p class="small muted" style="margin:6px 0 0">Importance history: ${e.rankLog.map(r => `${impN(r.imp)} on ${esc(fmtS(r.date))}`).join(', ')}, now ${impN(e.imp)}.</p>` : '';
  const details = [['Who', e.who], ['Where', e.where], ['CoreFire value', e.value]].filter(d => d[1]);
  const long = clampLong && e.what.length > 450;
  return `<div class="entry">
      <div class="ehd">${impDot(e.imp)}<div><div class="edate">${esc(fmtD(e.date, e.prec, true))}</div><div class="small">${PS.KIND[e.kind]} ${e.status && e.status !== 'same' ? PS.badgeS(e.status) : ''}</div></div></div>
      <p class="etext${long ? ' clampL' : ''}">${entryText(e.what)}</p>${long ? `<button class="linkb" data-more="1">Read more ↓</button>` : ''}
      ${BQ_MARK.test(e.what) ? (admin ? `<p class="small muted">Readers see a button here: “See the 12 Bible Questions →”</p>` : `<button class="pri" data-gobq="${e.id}" style="width:100%;margin:6px 0 10px">See the 12 Bible Questions →</button>`) : ''}
      ${/EasyEnglish Bible/.test(e.what) ? `<p class="small muted" style="margin:0 0 8px">${esc(PS.EASY_CREDIT)}</p>` : ''}
      ${details.length ? `<dl class="dets">${details.map(d => `<dt>${d[0]}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>` : ''}
      ${PS.updatesHTML(e, !!tools)}
      ${admin && !mine ? `<p class="small muted">${e.share ? 'Prayer Partners can see this entry.' : '🔒 Only you can see this entry.'}</p>` : ''}
      ${admin && !mine && e.prayed_before != null ? `<p class="small muted">🙏 ${e.prayed_before} prayer${e.prayed_before === 1 ? '' : 's'} prayed since the entry before this one. Only you see this.</p>` : ''}
      ${tools ? `<div class="row" style="margin-top:6px"><button class="pri" data-uadd="${e.id}">+ Add an update</button><button class="sec" data-eedit="${e.id}">✎ ${tools === 'admin' ? 'Edit or move' : 'Edit'}</button></div>` : ''}
    </div>
    ${!admin || !rankButtons ? '' : `<div class="rankbox"><strong>${PS.impLabel(e.imp)}</strong>
      <p class="small muted" style="margin:2px 0 8px">Tap a number to change it. Changes are saved with the date.</p><div class="rk">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button data-r="${n}" aria-pressed="${n === e.imp}">${n}</button>`).join('')}</div>
      ${hist}</div>`}`;
};

// The full list: the order buttons at the top, then each entry on one long scrolling page, 20 at a time.
PS.PAGE = 20;
PS.fullHTML = (p, order, opts = {}) => {
  const list = PS.sortBy(p.entries, order), n = Math.min(list.length, opts.count || PS.PAGE);
  return `${opts.noTitle ? '' : `<p class="ptitle" style="font-size:22px">${esc(PS.title(p))}</p>`}
    ${PS.chips(order, 'data-fo')}
    <p class="small muted" style="margin:0">${plural(list.length, 'entry', 'entries')} (${PS.ORDNAME[order]})</p>
    ${opts.tools ? `<button class="pri" data-add="1" style="width:100%;margin:10px 0 0">+ Add an entry</button>` : ''}
    ${list.slice(0, n).map(e => `<section class="fl" id="ent-${e.id}">${PS.entryBlock(e, !!opts.admin, false, true, !!opts.mine, opts.tools)}</section>`).join('')}
    ${n < list.length ? `<button class="sec" data-fmore="${n + PS.PAGE}" style="width:100%;margin-top:16px">See more (${list.length - n} more)</button>` : ''}
    <button class="sec" data-fb="1" style="width:100%;margin-top:16px">${opts.backText || '↑ Back'}</button>`;
};
// After showing the full list: open it at the entry that was tapped, lightly highlighted.
PS.fullCount = (p, order, eid) => { const i = PS.sortBy(p.entries, order).findIndex(e => e.id === eid); return Math.max(PS.PAGE, Math.ceil((i + 1) / PS.PAGE) * PS.PAGE); };
PS.goTo = eid => { const el = eid && document.getElementById('ent-' + eid); if (!el) return; el.scrollIntoView({block:'start'}); window.scrollBy(0, -8); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 2600); };

PS.rankRow = (cur, attr) => `<div class="rk">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" ${attr}="${n}" aria-pressed="${n === cur}">${impN(n)}</button>`).join('')}</div>`;
// "Read more" opens a long text, and "Show less" closes it again. "Show earlier updates" opens the full list of updates,
// and "Show fewer updates" (at the top and at the bottom) goes back to the two most recent. After closing, the page stays
// where the reader was, so they can keep scrolling through the entries.
const keepInView = el => { const r = el.getBoundingClientRect(); if (r.top < 0) { el.scrollIntoView({block:'start'}); window.scrollBy(0, -12); } };
PS.wireMore = root => {
  root.querySelectorAll('[data-more]').forEach(b => b.onclick = () => {
    const t = b.previousElementSibling, open = t.classList.toggle('clampL') === false;
    b.textContent = open ? 'Show less ↑' : 'Read more ↓';
    if (!open) keepInView(t);
  });
  root.querySelectorAll('[data-ups]').forEach(b => {
    const box = b.closest('.ups'), more = b.nextElementSibling, less = box.querySelector('[data-upsless]'), n = Number(b.dataset.ups);
    const set = open => {
      more.classList.toggle('hide', !open); less.classList.toggle('hide', !open);
      b.textContent = open ? 'Show fewer updates ↑' : `Show ${n} earlier update${n === 1 ? '' : 's'} ↓`;
    };
    b.onclick = () => set(more.classList.contains('hide'));
    less.onclick = () => { set(false); keepInView(box); };
  });
};

// A date someone chooses: a full day, a month and year, or a year only.
const z = n => String(n).padStart(2, '0');
PS.dateField = (id, d, prec, label) => {
  d = d ? new Date(d) : new Date(); prec = prec || 'day';
  const ymd = `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`, today = new Date(), max = `${today.getFullYear()}-${z(today.getMonth()+1)}-${z(today.getDate())}`;
  return `<label for="${id}P">${label || 'When did this happen?'}</label>
    <select id="${id}P" data-v="${prec}"><option value="day">An exact day</option><option value="month">A month and year</option><option value="year">A year only</option></select>
    <input id="${id}D" type="date" value="${ymd}" max="${max}" style="margin-top:8px">
    <select id="${id}M" style="margin-top:8px">${['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => `<option value="${z(i+1)}"${i === d.getMonth() ? ' selected' : ''}>${m}</option>`).join('')}</select>
    <input id="${id}Y" type="number" inputmode="numeric" min="1900" max="${today.getFullYear()}" value="${d.getFullYear()}" placeholder="Year, like 2004" style="margin-top:8px">`;
};
PS.wireDate = id => {
  const P = document.getElementById(id + 'P'); if (!P) return;
  if (P.dataset.v){ P.value = P.dataset.v; delete P.dataset.v; }
  const show = () => { const v = P.value; document.getElementById(id + 'D').classList.toggle('hide', v !== 'day'); document.getElementById(id + 'M').classList.toggle('hide', v !== 'month'); document.getElementById(id + 'Y').classList.toggle('hide', v === 'day'); };
  P.onchange = show; show();
};
PS.readDate = id => {
  const prec = document.getElementById(id + 'P').value, y = document.getElementById(id + 'Y').value.trim();
  if (prec === 'day') return {value: document.getElementById(id + 'D').value, prec};
  if (prec === 'month') return {value: `${y}-${document.getElementById(id + 'M').value}`, prec};
  return {value: y, prec};
};

// The form for adding or editing an entry (Coach Ty's and a Prayer Partner's own use the same one).
PS.LABEL_OPTS = '<option value="progress">In Progress (yellow)</option><option value="answered">Answered (green)</option><option value="differently">Answered Differently (red)</option><option value="same">No label</option>';
PS.entryForm = (title, e, admin) => `<h2>${e ? 'Edit this entry' : 'Add an entry'}</h2><p class="ptitle" style="font-size:20px">${esc(title)}</p>
  ${PS.dateField('fd', e ? e.date : null, e ? e.prec : 'day')}
  <p class="small muted" style="margin:4px 0 0">For something long ago, you can pick just a month and year, or just a year.</p>
  <label for="fWhat">What happened?</label><textarea id="fWhat" placeholder="Example: We met with the school board today.">${e ? esc(e.what) : ''}</textarea>
  ${e ? '' : `<label>How important is this moment?</label>${PS.rankRow(1, 'data-fr')}<p class="small muted" style="margin:4px 0 0">You can change this later, as its importance becomes clearer.</p>`}
  <label for="fSt">Label for this entry</label><select id="fSt">${PS.LABEL_OPTS}</select>
  <label for="fKind">Kind of moment</label><select id="fKind"><option value="hard">🛡️ A hard moment</option><option value="good">🔥 Good news</option><option value="note" selected>📌 Update</option></select>
  <label for="fWho">Who? (optional, up to 3 names, separated by commas)</label><input id="fWho" value="${e ? esc(e.who || '') : ''}">
  <label for="fWhere">Where? (optional, up to 3 places, separated by commas)</label><input id="fWhere" value="${e ? esc(e.where || '') : ''}">
  ${admin ? `<label for="fShare">Who can see this entry?</label><select id="fShare"><option value="0">Only me</option><option value="1" selected>Prayer Partners and me</option></select>
  <label for="fVal">CoreFire value (optional)</label><select id="fVal"><option value="">None</option>${PS.VALUES.map(v => `<option>${v}</option>`).join('')}</select>` : ''}
  <div class="row" style="margin-top:18px"><button class="pri" id="fSave">${e ? 'Save changes' : 'Save this entry'}</button><button class="sec" id="fCancel">Cancel</button></div><div id="fErr"></div>`;
// Wire it up: returns a function that reads the form.
PS.wireEntryForm = e => {
  PS.wireDate('fd');
  let imp = 1;
  document.querySelectorAll('[data-fr]').forEach(b => b.onclick = () => { imp = Number(b.dataset.fr); document.querySelectorAll('[data-fr]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  if (e){ document.getElementById('fSt').value = e.status && e.status !== '' ? e.status : 'same'; document.getElementById('fKind').value = e.kind;
    if (document.getElementById('fShare')){ document.getElementById('fShare').value = e.share ? '1' : '0'; document.getElementById('fVal').value = e.value || ''; } }
  return () => { const d = PS.readDate('fd'), g = id => document.getElementById(id);
    return {happened_on: d.value, date_prec: d.prec, what: g('fWhat').value, imp, status: g('fSt').value, kind: g('fKind').value, who: g('fWho').value, place: g('fWhere').value,
      ...(g('fShare') ? {share: g('fShare').value === '1', value: g('fVal').value} : {})}; };
};

// The form for adding or editing an update inside an entry.
PS.updateForm = (e, u) => `<h2>${u ? 'Edit this update' : 'Add an update'}</h2>
  <p class="small muted" style="margin:0">To the entry from ${esc(fmtD(e.date, e.prec))}:</p><p class="req" style="font-size:18px">${esc(PS.short(e.what, 140))}</p>
  <label for="uWhat">The update</label><textarea id="uWhat" placeholder="Example: We heard back today, and the answer is yes.">${u ? esc(u.what) : ''}</textarea>
  <label class="row" style="gap:10px;align-items:center;font-weight:400;margin-top:14px"><input type="checkbox" id="uPast" style="width:auto"${u && u.chosen ? ' checked' : ''}> This is about something from the past (choose its date)</label>
  <div id="uDateBox" class="${u && u.chosen ? '' : 'hide'}">${PS.dateField('ud', u && u.chosen ? u.chosen : null, u && u.chosen ? u.prec : 'year', 'When did it happen?')}</div>
  <p class="small muted" style="margin:6px 0 0">Otherwise the update is dated today, automatically.</p>
  ${u ? '' : `<label for="uSt">Label for the entry after this update</label><select id="uSt"><option value="-">Keep the same (${e.status && PS.STATUS[e.status] ? PS.STATUS[e.status] : 'no label'})</option>${PS.LABEL_OPTS.replace('value="same"', 'value=""')}</select>`}
  <div class="row" style="margin-top:18px"><button class="pri" id="uSave">${u ? 'Save changes' : 'Save this update'}</button><button class="sec" id="uCancel">Cancel</button></div><div id="uErr"></div>
  ${u ? '<button class="sec" id="uDel" style="width:100%;margin-top:22px;color:var(--red)">Delete this update</button>' : ''}`;
PS.wireUpdateForm = () => {
  PS.wireDate('ud');
  const past = document.getElementById('uPast');
  past.onchange = () => document.getElementById('uDateBox').classList.toggle('hide', !past.checked);
  return () => { const d = past.checked ? PS.readDate('ud') : {value:'', prec:'day'}, st = document.getElementById('uSt');
    return {what: document.getElementById('uWhat').value, chosen_on: d.value, chosen_prec: d.prec, ...(st && st.value !== '-' ? {status: st.value} : {})}; };
};
PS.findUpdate = (p, uid) => { for (const e of p.entries){ const u = e.updates.find(x => x.id === uid); if (u) return {e, u}; } return {}; };
})();
