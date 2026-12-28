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
// questions to ask next, and key verses (EasyEnglish Bible) that fill in with one tap.
const GUIDE = [
{
"solid": "Honest about where they are today; names what faith means to them; connects faith to daily choices, not only Sundays.",
"ask": "What does faith look like on a normal Tuesday for you? Who in your life shows you what faith looks like?",
"verses": [
[
"Hebrews 11:6",
"Unless we trust God, it is impossible for us to make God happy. Anyone who comes to God must believe that God is there. They must also believe that God helps everyone who wants to know him."
],
[
"Matthew 22:37",
"Jesus replied to him, ‘You should love the Lord your God completely: Love him with all your mind. Love him with all that you are. Love him in all that you think."
]
]
},
{
"solid": "The Bible is God’s Word, given through people God inspired; it is true and useful for teaching and guiding life; it matters for their own choices, not only as an old book.",
"ask": "If God wanted to speak to people, how might He do it? What is one verse you have heard that stuck with you?",
"verses": [
[
"2 Timothy 3:16–17",
"Everything that is written in the Bible comes from God's Spirit. It helps us in many ways. The Bible teaches us what is true. It warns us when we are doing wrong things. It shows us what is right. It teaches us how to live good lives. As a result, people who want to serve God can know how to live properly. They will be people who are ready to do all kinds of good things."
],
[
"Psalm 119:105",
"Your word is like a lamp that shines as my guide. It shows me the right way to live."
]
]
},
{
"solid": "Each person is made in God’s image and has great worth, and each person is born with a sinful nature, so each of us needs a Savior. A Solid answer holds both truths.",
"ask": "Did anyone have to teach a two-year-old to say “mine”? If people are born good, why does everyone do wrong things?",
"verses": [
[
"Genesis 1:27",
"God made humans. He made them to be like himself. He made them to be male and female."
],
[
"Psalm 51:5",
"Yes, even from the day I was born I have done bad things. I have always been guilty of sin."
],
[
"Romans 3:23",
"All people have done wrong things. Nobody is as good as God in his glory wants them to be."
]
]
},
{
"solid": "Jesus is the Son of God who became a man; He lived, taught, died for our sins, and rose again; He is the way to God. Described in their own words, as if to a friend.",
"ask": "Who did Jesus say He was? Why do you think He came?",
"verses": [
[
"John 1:14",
"The Word became human. He lived among us. We saw his great glory. He has the glory of the Father's one true Son. He is full of God's grace and his truth."
],
[
"John 14:6",
"Jesus answered, ‘I am the way. I am the truth. I am the life. Nobody comes to the Father except by me."
]
]
},
{
"solid": "Yes, Jesus was tempted like us but never sinned; because He had no sin of His own, He could take the punishment for our sin.",
"ask": "If Jesus had sins of His own, could He pay for someone else’s?",
"verses": [
[
"Hebrews 4:15",
"Jesus, our great priest understands us. He knows how weak we are. He knows that we sometimes want to do wrong things. The devil tried to make him do all those same kinds of wrong things. But Jesus never did anything wrong."
],
[
"2 Corinthians 5:21",
"Christ never did any wrong thing, but God punished him as if he had. He died as punishment for our sins. As a result, we become right with God when we belong to Christ. We become right, because he is right."
]
]
},
{
"solid": "Jesus died to pay the penalty for our sins, out of love; He rose again, proving He defeated sin and death, and offering eternal life.",
"ask": "Whose sins did Jesus die for? What would be different if He had stayed in the grave?",
"verses": [
[
"Romans 5:8",
"But God has shown us how much he loves us. Even when we still did not obey God, Christ died on our behalf."
],
[
"1 Corinthians 15:3–4",
"I received the good news from Christ, and I told that message to you. I told you the most important things: Christ died as a sacrifice for our sins. The Bible already said how that would happen. People buried his dead body. On the third day after that, God raised him up to live again. The Bible speaks about that too."
],
[
"Romans 6:23",
"If you serve sin as your master, it will pay you with death. But if you belong to our Lord Jesus Christ, God gives you a gift! That gift is life with God for ever."
]
]
},
{
"solid": "Salvation is a gift of God’s grace, received through faith, not earned by good works; good works are the fruit of being saved, not the price of it.",
"ask": "If we could earn heaven, how good would be good enough? What is the difference between a gift and a paycheck?",
"verses": [
[
"Ephesians 2:8–9",
"When you believed in Jesus, God saved you because he is very kind. You could not save yourselves, but that is God's gift to you. He has not saved you as a result of any good things that you have done. So nobody has any reason to be proud about it."
],
[
"Ephesians 2:10",
"It is God who has worked in us to make us what we are. He has given us a new life because we are united with Christ Jesus. He saved us so that now we can do good things in our lives. Those are good things that he has already prepared for us to do."
]
]
},
{
"solid": "Being born again is a new spiritual life that begins when a person believes in Jesus and receives Him; they become a new creation. An honest “not yet” or “I’m not sure” is welcome, and a mentor can explain how to begin.",
"ask": "Is being born again something you do, or something God does? Would you like to talk about how a person begins a relationship with Jesus?",
"verses": [
[
"John 3:3",
"Jesus replied, ‘I tell you this. Unless a person is born from above, they cannot understand the kingdom of God.’"
],
[
"John 1:12",
"But some people did accept him and they believed in him. He gave authority to those people to become God's children."
],
[
"Romans 10:9",
"The message is this: you must say clearly that Jesus is the Lord. Also, you must believe deep inside yourself that God raised him to life again after his death. Then God will save you."
],
[
"2 Corinthians 5:17",
"When anyone belongs to Christ, they become a new person. Their old way of life has gone. Their new life has begun!"
]
]
},
{
"solid": "Prayer is talking with God, anytime and anywhere; God hears His children; He answers in His wisdom, sometimes yes, sometimes wait, sometimes with something better.",
"ask": "Besides asking, what else can we say to God? Has God ever answered a prayer in a way you did not expect?",
"verses": [
[
"Philippians 4:6–7",
"Do not worry about anything. Instead, pray to God about everything. Ask him to help you with the things that you need. And thank him for his help. If you do that, God will give you peace in your minds. That peace is so great that nobody can completely understand it. You will not worry or be afraid, because you belong to Christ Jesus."
],
[
"1 John 5:14",
"Also, we can trust God to help us when we turn to him. We know that he will hear us. When we ask for anything that he wants us to have, he listens to us."
]
]
},
{
"solid": "There is a real enemy, but God is far greater; we pray for protection because we depend on God, and we stand strong in His power, not our own. The answer should leave the person feeling safe in God, not afraid.",
"ask": "Who is stronger, God or the enemy? What could you pray when you feel afraid or tempted?",
"verses": [
[
"1 John 4:4",
"My little children, you belong to God. You have won against those people with a false message. You have been able to do that because God's Holy Spirit is in you. He is more powerful than the spirit that belongs to this world."
],
[
"Ephesians 6:10–11",
"At the end of my letter, I want to say this to you: Be strong with the strength of the Lord. Let his great power make you strong. Use all the help that God gives to us. Then you can be like a soldier who fights against the devil. You must put on the whole armour that God gives to us. The devil attacks us in clever ways, and we need to be strong."
],
[
"James 4:7",
"So obey God's authority. Be strong against the devil and he will run away from you."
]
]
},
{
"solid": "Specific, real examples from their own life (how they treat family, school, work, friends, words, choices), done out of love for God, not to earn salvation.",
"ask": "What is one thing you could do this week that would honor God? Who sees your example?",
"verses": [
[
"1 Corinthians 10:31",
"Whatever you are doing, give honour to God. That includes when you eat food, or when you drink anything."
],
[
"Matthew 5:16",
"You must be sure that your light shines well. Then you will give light to other people. They will see all the good things that you do. Then they will praise God, who is your Father in heaven.’"
],
[
"Micah 6:8",
"No! The Lord has told each of you what is good. He has shown you how he wants you to live. You must do what is right and fair. You must always be kind to other people. And you must be careful to obey your God."
]
]
},
{
"solid": "Joy and contentment come from God, not from circumstances; contentment is learned; God gives strength in hard times. Many participants live in difficult situations, so mentors should listen carefully and respond with warmth.",
"ask": "What is the difference between happiness and joy? When have you seen someone have joy in a hard time?",
"verses": [
[
"Philippians 4:11–13",
"When I say this, it is not because I need anything. I have learned to be happy, whatever things may happen to me. I know how to be happy when I need things. I also know how to be happy when I have more than enough. I have learned this secret. I can be happy when I have enough food to eat, and also when I am hungry. I can be happy when I have plenty of things, and also when I have nothing. I can do all these things because Christ makes me strong."
],
[
"Nehemiah 8:10",
"Nehemiah said to the people, ‘Go to your homes and eat some good food. Drink sweet drinks. Share your food and your drink with people who do not have enough for themselves. This is a holy day for our Lord, so do not be sad. The Lord will give you joy so that you can be strong.’"
]
]
}
];
const EASY_CREDIT = 'Scripture quotations are from the EasyEnglish Bible Copyright © MissionAssist 2018, 2024 – UK Charitable Incorporated Organisation 1162807. Used by permission. All rights reserved.';
window.BQX = {EASY_CREDIT, BQ, BQS, bqPill, BQ_EXAMPLES, postHTML, GUIDE};
})();
