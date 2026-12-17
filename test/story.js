// CoreFire Prayer Shield: shared look for prayer requests and their stories.
// Used by the Prayer Partner page (index.html) and the admin page (admin.html).
(function(){
const PS = window.PS = {};
const esc = PS.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
PS.STATUS = {answered:'Answered', progress:'In Progress', differently:'Answered Differently'};
PS.KIND = {good:'🔥 Good news', hard:'🛡️ A hard moment', note:'📌 Update'};
PS.VALUES = ['Community','Integrity','Intelligence','Skills','Wellness'];
PS.ORDNAME = {old:'oldest first', new:'newest first', imp:'most important first'};
const fmt = PS.fmt = d => new Date(d).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
const fmtS = PS.fmtS = d => new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'});
PS.short = (s, n=60) => s.length > n ? s.slice(0, n-1).trim() + '…' : s;
PS.badgeS = s => s ? `<span class="badge b-${s}">${PS.STATUS[s]}</span>` : '';
const impDot = PS.impDot = n => `<span class="imp i${n}" aria-label="Importance ${n} of 10">${n}</span>`;

// Turn the server's answer into the shape the pages use.
PS.norm = p => {
  p.date = new Date(p.sent_at);
  p.rankLog = (p.rank_log || []).map(r => ({imp:r.imp, date:new Date(r.at)}));
  p.entries = (p.entries || []).map(e => ({...e,
    date: new Date(String(e.happened_on).slice(0,10) + 'T12:00:00'),
    where: e.place || '', share: e.share !== false,
    rankLog: (e.rank_log || []).map(r => ({imp:r.imp, date:new Date(r.at)}))}));
  return p;
};

// Oldest, Newest, Most important (ties: most recent first).
PS.sortBy = (list, order) => {
  const l = list.slice();
  if (order === 'imp') return l.sort((a,b) => b.imp - a.imp || b.date - a.date || b.id - a.id);
  if (order === 'new') return l.sort((a,b) => b.date - a.date || b.id - a.id);
  return l.sort((a,b) => a.date - b.date || a.id - b.id);
};
PS.chips = (cur, attr) => `<div class="chips" role="group" aria-label="Order">${[['old','Oldest'],['new','Newest'],['imp','Most important']].map(([k,t]) => `<button class="chip" ${attr}="${k}" aria-pressed="${cur===k}">${t}</button>`).join('')}</div>`;

// The three parts of a prayer.
PS.prayerBody = p => `${p.thanks ? `<p>${esc(p.thanks)}</p>` : ''}${p.protection ? `<p>${esc(p.protection)}</p>` : ''}<p class="req3">${esc(p.request)}</p><p>In Jesus’ name, Amen.</p>${p.verse ? `<p class="verse">${esc(p.verse)}</p>` : ''}`;

// One prayer request in a list: importance circle, 2 lines of the request, 1 line of facts.
PS.plItem = x => `<li><button data-id="${x.id}" class="prow">${impDot(x.imp)}<span class="pcol"><span class="clamp2">${esc(PS.short(x.request, 48))}</span>
  <span class="meta"><span>${esc(fmtS(x.date))}</span>${PS.badgeS(x.status)}<span>${x.entries.length} ${x.entries.length === 1 ? 'entry' : 'entries'}</span></span></span></button></li>`;

// "The story of this prayer" box: the top five entries in the chosen order.
PS.storyHTML = (p, order, admin) => {
  const list = PS.sortBy(p.entries, order);
  return `<div class="storyhd"><h3>The story of this prayer</h3><span class="muted small">${list.length} ${list.length === 1 ? 'entry' : 'entries'}</span></div>
    ${PS.chips(order, 'data-o')}
    ${admin ? `<button class="pri" data-add="1" style="width:100%;margin:6px 0 4px">+ Add an entry</button>` : ''}
    <ul class="ents">${list.slice(0, 5).map(e => `<li><button data-e="${e.id}">${impDot(e.imp)}<span class="et"><span class="l1">${esc(fmtS(e.date))}, ${e.date.getFullYear()} · ${PS.KIND[e.kind]}${admin && !e.share ? ' · 🔒' : ''}</span><span class="l2">${esc(e.what)}</span></span></button></li>`).join('') || '<li class="muted" style="padding:12px 0">No entries yet.</li>'}</ul>
    ${list.length > 5 ? `<button class="sec" data-all="1" style="width:100%;margin-top:8px">See all ${list.length} entries</button>` : ''}`;
};

// One entry, as it looks on its own page and in the full list.
PS.entryBlock = (e, admin, rankButtons, clampLong, mine) => {
  const hist = e.rankLog.length ? `<p class="small muted" style="margin:6px 0 0">Importance history: ${e.rankLog.map(r => `${r.imp} on ${esc(fmtS(r.date))}`).join(', ')}, now ${e.imp}.</p>` : '';
  const details = [['Who', e.who], ['Where', e.where], ['CoreFire value', e.value]].filter(d => d[1]);
  const long = clampLong && e.what.length > 450;
  return `<div class="entry">
      <div class="ehd">${impDot(e.imp)}<div><div class="edate">${esc(fmt(e.date))}, ${e.date.getFullYear()}</div><div class="small">${PS.KIND[e.kind]} ${e.status !== 'same' ? PS.badgeS(e.status) : ''}</div></div></div>
      <p class="etext${long ? ' clampL' : ''}">${esc(e.what).replace(/\n/g,'<br>')}</p>${long ? `<button class="linkb" data-more="1">Read more ↓</button>` : ''}
      ${details.length ? `<dl class="dets">${details.map(d => `<dt>${d[0]}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>` : ''}
      ${admin && !mine ? `<p class="small muted">${e.share ? 'Prayer Partners can see this entry.' : '🔒 Only you can see this entry.'}</p>` : ''}
      ${admin && !mine && e.prayed_before != null ? `<p class="small muted">🙏 ${e.prayed_before} prayer${e.prayed_before === 1 ? '' : 's'} prayed since the entry before this one. Only you see this.</p>` : ''}
    </div>
    ${!admin ? '' : `<div class="rankbox"><strong>Importance: ${e.imp} of 10</strong>
      ${rankButtons ? `<p class="small muted" style="margin:2px 0 8px">Tap a number to change it. Changes are saved with the date.</p><div class="rk">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button data-r="${n}" aria-pressed="${n === e.imp}">${n}</button>`).join('')}</div>` : ''}
      ${hist}</div>`}`;
};

// A single entry page: Previous, Next, and Full list.
PS.entryHTML = (p, e, order, admin) => {
  const list = PS.sortBy(p.entries, order), i = list.indexOf(e), prev = list[i-1], next = list[i+1];
  return `<p class="small muted" style="margin:0">Entry ${i+1} of ${list.length} (${PS.ORDNAME[order]})</p>
    <p class="req">${esc(p.request)}</p>
    ${PS.entryBlock(e, admin, admin, false)}
    <div class="navrow">${prev ? `<button class="sec" data-go="${prev.id}">← Previous</button>` : ''}${next ? `<button class="sec" data-go="${next.id}">Next →</button>` : ''}<button class="sec" data-full="1">Full list</button></div>`;
};

// The full list: each entry on one long scrolling page.
PS.fullHTML = (p, order, admin) => {
  const list = PS.sortBy(p.entries, order);
  return `${admin ? `<button class="sec" data-fb="1" style="margin-bottom:10px">← Back</button>` : ''}
    <p class="small muted" style="margin:0">All ${list.length} entries (${PS.ORDNAME[order]})</p><p class="req">${esc(p.request)}</p>
    ${list.map(e => `<section class="fl">${PS.entryBlock(e, admin, false, true)}</section>`).join('')}
    <button class="sec" data-fb="1" style="width:100%;margin-top:16px">↑ Back</button>`;
};
PS.rankRow = (cur, attr) => `<div class="rk">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button type="button" ${attr}="${n}" aria-pressed="${n === cur}">${n}</button>`).join('')}</div>`;
PS.wireMore = root => root.querySelectorAll('[data-more]').forEach(b => b.onclick = () => { b.previousElementSibling.classList.remove('clampL'); b.remove(); });
})();
