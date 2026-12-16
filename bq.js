// CoreFire Prayer Shield: the 12 Bible Questions, shared by index.html and admin.html.
(function(){
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtS = d => new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const BQ = [
  'How important is your faith in your life?',
  'What does it mean to you to be successful?',
  'Do you believe it is possible to be content and have joy in all circumstances? If so, how?',
  'Do you think God created the universe? Why or why not?',
  'Do you think God rules the universe? If so, how does He do that?',
  'Do you believe people are basically born good or born bad? What is your reasoning?',
  'How would you describe Christ to a person who is unfamiliar with Him?',
  'Do you believe that Jesus Christ lived a sinless life on earth? Why does that matter?',
  'Why did Jesus die on the cross, and why does it matter that He rose from the dead?',
  'Do you believe that eternal salvation is possible through grace, by works, or both? Why?',
  'Do you consider yourself “born again”? What does being “born again” mean to you?',
  'Do you believe it is important to live a life that is honoring to God? If so, what are some examples of how you can do that?'
];
const BQS = {respond:'Respond', pending:'Pending', research:'Research', solid:'Solid'};
const bqPill = s => `<span class="bqp bq-${s}">${BQS[s]}</span>`;
const V = {
  ps515: ['Psalm 51:5', 'Behold, I was shapen in iniquity; and in sin did my mother conceive me.'],
  rom323: ['Romans 3:23', 'For all have sinned, and come short of the glory of God;'],
  eph289: ['Ephesians 2:8–9', 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'],
};
// Examples built in, so testers can see how the system works (question index: 0 to 11).
const BQ_EXAMPLES = {
  5: {status:'solid', posts:[
    {who:'youth', days:21, text:'I think people are born good. Babies don’t do anything wrong. People learn to be bad from the people around them and from bad choices.'},
    {who:'mentor', days:20, status:'research', text:'Good thinking about babies. Please read these two verses, then tell me if they change your answer. What do they say about how we are born?', verses:[V.ps515, V.rom323]},
    {who:'youth', days:18, text:'I didn’t know the Bible said that. Psalm 51:5 says we are born in sin, and Romans 3:23 says all have sinned. So we are born with a sin nature. That’s why everyone needs Jesus, not just “bad” people.'},
    {who:'mentor', days:17, status:'solid', text:'Excellent. You read the verses and explained them in your own words. That is a solid understanding.'}]},
  9: {status:'research', posts:[
    {who:'youth', days:6, text:'Both. You have to believe in God, but you also have to be a good person and do good things to get into heaven.'},
    {who:'mentor', days:5, status:'research', text:'Thank you for your honest answer. Please read this verse and tell me what it says about grace and works.', verses:[V.eph289]}]},
  1: {status:'pending', posts:[
    {who:'youth', days:2, text:'Being successful means having a good job, taking care of my family, and being happy.'}]},
};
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
