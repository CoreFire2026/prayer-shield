// CoreFire Prayer Shield: the 12 Bible Questions, shared by index.html and admin.html.
(function(){
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtS = d => new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const BQ = [
  'How important is your faith in your life?',
  'The Bible says it is God’s Word to us. What do you think the Bible is, and why could it matter for your life?',
  'Do you believe people are basically born good or born bad? What is your reasoning?',
  'How would you describe Christ to a person who is unfamiliar with Him?',
  'Do you believe that Jesus Christ lived a sinless life on earth? Why does that matter?',
  'Why did Jesus die on the cross, and why does it matter that He rose from the dead?',
  'Do you believe that eternal salvation is possible through grace, by works, or both? Why?',
  'Do you consider yourself “born again”? What does being “born again” mean to you?',
  'What is prayer, and how do you think God hears and answers it?',
  'The Bible says we have an enemy who wants to pull us away from God, but God is far greater and protects His children. Why is it important to ask God for His protection?',
  'Do you believe it is important to live a life that is honoring to God? If so, what are some examples of how you can do that?',
  'Do you believe it is possible to be content and have joy in all circumstances? If so, how?'
];
const BQS = {respond:'Respond', pending:'Pending', research:'Research', solid:'Solid'};
const bqPill = s => `<span class="bqp bq-${s}">${BQS[s]}</span>`;
const V = {
  ps515: ['Psalm 51:5', 'Behold, I was shapen in iniquity; and in sin did my mother conceive me.'],
  rom323: ['Romans 3:23', 'For all have sinned, and come short of the glory of God;'],
  eph289: ['Ephesians 2:8–9', 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'],
};
// Examples built in, so testers can see how the system works (question index: 0 to 11).
const BQ_EXAMPLES = {};   // Version 3 of the questions (Dec 24, 2026): no example answers for now
Object.values(BQ_EXAMPLES).forEach(x => x.posts.forEach(p => p.date = new Date(Date.now() - p.days * 864e5)));

// One message in a question's conversation. Posts from the server carry verse_ref and verse_text.
const postHTML = (p, mine, name) => {
  const verses = p.verses || (p.verse_ref ? [[p.verse_ref, p.verse_text]] : []);
  return `<div class="bqpost ${p.who === 'mentor' ? 'mentor' : 'youth'}">
    <div class="small muted">${p.who === 'mentor' ? 'Mentor' : (mine ? 'You' : esc(name || 'Young person'))}${p.kind === 'comment' ? ' · comment' : ''} · ${esc(fmtS(p.date || p.at))}${p.who === 'mentor' && p.status ? ' · ' + bqPill(p.status) : ''}</div>
    <p>${esc(p.text).replace(/\n/g, '<br>')}</p>
    ${verses.map(v => `<blockquote class="verseq"><strong>${esc(v[0])}</strong>${v[1] ? ` “${esc(v[1])}”` : ''}</blockquote>`).join('')}
  </div>`;
};
window.BQX = {BQ, BQS, bqPill, BQ_EXAMPLES, postHTML};
})();
