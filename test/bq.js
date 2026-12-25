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
const KIND = {comment:'comment', thought:'new thought', question:'question for the mentor'};
const postHTML = (p, mine, name) => {
  const verses = p.verses || (p.verse_ref ? [[p.verse_ref, p.verse_text]] : []);
  return `<div class="bqpost ${p.who === 'mentor' ? 'mentor' : 'youth'}">
    <div class="small muted">${p.who === 'mentor' ? esc(p.mentor_name || 'Mentor') + (p.ai_help ? ', with AI help' : '') : (mine ? 'You' : esc(name || 'Participant'))}${KIND[p.kind] ? ' · ' + KIND[p.kind] : ''} · ${esc(fmtS(p.date || p.at))}${p.who === 'mentor' && p.status ? ' · ' + bqPill(p.status) : ''}</div>
    <p>${esc(p.text).replace(/\n/g, '<br>')}</p>
    ${verses.map(v => `<blockquote class="verseq"><strong>${esc(v[0])}</strong>${v[1] ? ` “${esc(v[1])}”` : ''}</blockquote>`).join('')}
  </div>`;
};
// Mentor Guide (Version 5 of the Bible Questions document, Dec 25, 2026): for each question, what a Solid answer shows,
// questions to ask next, and key verses (King James Version) that fill in with one tap.
const GUIDE = [
{
"solid": "Honest about where they are today; names what faith means to them; connects faith to daily choices, not only Sundays.",
"ask": "What does faith look like on a normal Tuesday for you? Who in your life shows you what faith looks like?",
"verses": [
[
"Hebrews 11:6",
"But without faith it is impossible to please him: for he that cometh to God must believe that he is, and that he is a rewarder of them that diligently seek him."
],
[
"Matthew 22:37",
"Jesus said unto him, Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind."
]
]
},
{
"solid": "The Bible is God’s Word, given through people God inspired; it is true and useful for teaching and guiding life; it matters for their own choices, not only as an old book.",
"ask": "If God wanted to speak to people, how might He do it? What is one verse you have heard that stuck with you?",
"verses": [
[
"2 Timothy 3:16–17",
"All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness: That the man of God may be perfect, throughly furnished unto all good works."
],
[
"Psalm 119:105",
"Thy word is a lamp unto my feet, and a light unto my path."
]
]
},
{
"solid": "Each person is made in God’s image and has great worth, and each person is born with a sinful nature, so each of us needs a Savior. A Solid answer holds both truths.",
"ask": "Did anyone have to teach a two-year-old to say “mine”? If people are born good, why does everyone do wrong things?",
"verses": [
[
"Genesis 1:27",
"So God created man in his own image, in the image of God created he him; male and female created he them."
],
[
"Psalm 51:5",
"Behold, I was shapen in iniquity; and in sin did my mother conceive me."
],
[
"Romans 3:23",
"For all have sinned, and come short of the glory of God;"
]
]
},
{
"solid": "Jesus is the Son of God who became a man; He lived, taught, died for our sins, and rose again; He is the way to God. Described in their own words, as if to a friend.",
"ask": "Who did Jesus say He was? Why do you think He came?",
"verses": [
[
"John 1:14",
"And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth."
],
[
"John 14:6",
"Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me."
]
]
},
{
"solid": "Yes, Jesus was tempted like us but never sinned; because He had no sin of His own, He could take the punishment for our sin.",
"ask": "If Jesus had sins of His own, could He pay for someone else’s?",
"verses": [
[
"Hebrews 4:15",
"For we have not an high priest which cannot be touched with the feeling of our infirmities; but was in all points tempted like as we are, yet without sin."
],
[
"2 Corinthians 5:21",
"For he hath made him to be sin for us, who knew no sin; that we might be made the righteousness of God in him."
]
]
},
{
"solid": "Jesus died to pay the penalty for our sins, out of love; He rose again, proving He defeated sin and death, and offering eternal life.",
"ask": "Whose sins did Jesus die for? What would be different if He had stayed in the grave?",
"verses": [
[
"Romans 5:8",
"But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us."
],
[
"1 Corinthians 15:3–4",
"For I delivered unto you first of all that which I also received, how that Christ died for our sins according to the scriptures; And that he was buried, and that he rose again the third day according to the scriptures:"
],
[
"Romans 6:23",
"For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord."
]
]
},
{
"solid": "Salvation is a gift of God’s grace, received through faith, not earned by good works; good works are the fruit of being saved, not the price of it.",
"ask": "If we could earn heaven, how good would be good enough? What is the difference between a gift and a paycheck?",
"verses": [
[
"Ephesians 2:8–9",
"For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast."
],
[
"Ephesians 2:10",
"For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them."
]
]
},
{
"solid": "Being born again is a new spiritual life that begins when a person believes in Jesus and receives Him; they become a new creation. An honest “not yet” or “I’m not sure” is welcome, and a mentor can explain how to begin.",
"ask": "Is being born again something you do, or something God does? Would you like to talk about how a person begins a relationship with Jesus?",
"verses": [
[
"John 3:3",
"Jesus answered and said unto him, Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God."
],
[
"John 1:12",
"But as many as received him, to them gave he power to become the sons of God, even to them that believe on his name:"
],
[
"Romans 10:9",
"That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved."
],
[
"2 Corinthians 5:17",
"Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new."
]
]
},
{
"solid": "Prayer is talking with God, anytime and anywhere; God hears His children; He answers in His wisdom, sometimes yes, sometimes wait, sometimes with something better.",
"ask": "Besides asking, what else can we say to God? Has God ever answered a prayer in a way you did not expect?",
"verses": [
[
"Philippians 4:6–7",
"Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus."
],
[
"1 John 5:14",
"And this is the confidence that we have in him, that, if we ask any thing according to his will, he heareth us:"
]
]
},
{
"solid": "There is a real enemy, but God is far greater; we pray for protection because we depend on God, and we stand strong in His power, not our own. The answer should leave the person feeling safe in God, not afraid.",
"ask": "Who is stronger, God or the enemy? What could you pray when you feel afraid or tempted?",
"verses": [
[
"1 John 4:4",
"Ye are of God, little children, and have overcome them: because greater is he that is in you, than he that is in the world."
],
[
"Ephesians 6:10–11",
"Finally, my brethren, be strong in the Lord, and in the power of his might. Put on the whole armour of God, that ye may be able to stand against the wiles of the devil."
],
[
"James 4:7",
"Submit yourselves therefore to God. Resist the devil, and he will flee from you."
]
]
},
{
"solid": "Specific, real examples from their own life (how they treat family, school, work, friends, words, choices), done out of love for God, not to earn salvation.",
"ask": "What is one thing you could do this week that would honor God? Who sees your example?",
"verses": [
[
"1 Corinthians 10:31",
"Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God."
],
[
"Matthew 5:16",
"Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven."
],
[
"Micah 6:8",
"He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?"
]
]
},
{
"solid": "Joy and contentment come from God, not from circumstances; contentment is learned; God gives strength in hard times. Many participants live in difficult situations, so mentors should listen carefully and respond with warmth.",
"ask": "What is the difference between happiness and joy? When have you seen someone have joy in a hard time?",
"verses": [
[
"Philippians 4:11–13",
"Not that I speak in respect of want: for I have learned, in whatsoever state I am, therewith to be content. I know both how to be abased, and I know how to abound: every where and in all things I am instructed both to be full and to be hungry, both to abound and to suffer need. I can do all things through Christ which strengtheneth me."
],
[
"Nehemiah 8:10 (end of the verse)",
"…for the joy of the LORD is your strength."
]
]
}
];
window.BQX = {BQ, BQS, bqPill, BQ_EXAMPLES, postHTML, GUIDE};
})();
