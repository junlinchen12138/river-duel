const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'), assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  vm.runInThisContext(m[1].replace('globalThis.RiverGame = {start,','globalThis.qa = {nextHand,estimate};globalThis.RiverGame = {start,'));
  if(globalThis.RiverRun)break;
}
let seed=767;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const {short,standard}=RiverDeck;
const cards=s=>s.split(' ');
const rank=(s,p)=>RiverGame.rank(cards(s),p);
for(const career of Object.keys(RiverCareers.all)){
  const pack=career==='gunner'?short:standard;
  const heroSeen=new Set(),bossSeen=new Set();
  for(let i=0;i<150;i++){
    const h=RiverGame.start({career,isBoss:i%2===0});
    assert.equal(h.deckMode,pack.id);
    const dealt=[...h.heroCards,...h.bossCards,...h.deck];
    assert.equal(dealt.length,pack.cards.length);
    assert.deepEqual(new Set(dealt),new Set(pack.cards));
    for(const card of h.heroCards)heroSeen.add(card[0]);
    for(const card of h.bossCards)bossSeen.add(card[0]);
    assert(Number.isFinite(h.equity) && h.equity>=0 && h.equity<=1);
  }
  assert.deepEqual(heroSeen,new Set(pack.ranks));assert.deepEqual(bossSeen,new Set(pack.ranks));
}
const nine='Ad 6h 7d 8c 9s', wheel='Ad 2h 3d 4c 5s';
const flush='Ad Kd Qd 9d 7d',boat='Ah As Ac 8d 8s';
assert.equal(rank(nine,short).category,4);assert.equal(rank(nine,standard).category,0);
assert.equal(rank(wheel,standard).category,4);
assert(rank(flush,short).score>rank(boat,short).score);
assert(rank(flush,standard).score<rank(boat,standard).score);
const six=rank('2c 3h 4d 5s 6c',standard);
assert(six.score>rank(wheel,standard).score);assert(RiverGame.rankReason(six,rank(wheel,standard)).includes('5 为顶'));
assert.equal(rank('Ac 2c 3c 4c 5c',standard).category,8);
for(const p of [standard,short])assert.equal(rank('Ac Kc Qc Jc Tc',p).name,'皇家同花顺');
const state={career:'weaver',heroCards:cards('As 6h Qs Jd'),board:cards('7s 8d 9c'),bossCards:cards('Ac 6s Qh Js')};
for(const p of [standard,short,standard]){
  const s={...state,deckMode:p.id};
  for(const grade of [RiverGame.heroRank(s),RiverGame.bossRank(s)]){assert.equal(grade.category,p===short?4:0);assert.equal(grade.pocket.length,2);assert.equal(grade.cards.length,5)}
  const connected=RiverSpecialties.pairRule({...s,specialty:'connected'});
  assert(connected('As','Kh'));assert.equal(connected('As','6h'),p===short);assert.equal(connected('As','2h'),p===standard);
}
const royal={...state,deckMode:'standard',heroCards:cards('2s 3h 4d 5d'),bossCards:cards('2d 3d 4s 5s'),board:cards('Ac Kc Qc Jc Tc')};
assert.equal(RiverGame.heroRank(royal).category,0);assert.equal(RiverGame.bossRank(royal).category,0);
assert.equal(RiverGame.heroRank({...royal,career:'river',heroCards:royal.heroCards.slice(0,2)}).name,'皇家同花顺');
const next=RiverDrawRelics.discardPreview(cards('Ah 2h Kc'),cards('3d 4c Qs'),standard);
assert(next[2].turnHint.includes('4 张（5）'));
for(const p of [standard,short]){
  const own=cards('Ah Ad'),board=cards('Ac 6d 7d 8d 9d');
  const pool=p.cards.filter(c=>!own.includes(c)&&!board.includes(c));
  let shares=0,pairs=0;const score=RiverGame.rank([...own,...board],p).score;
  for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++){
    const other=RiverGame.rank([pool[i],pool[j],...board],p).score;
    shares+=score===other?.5:Number(score>other);pairs++;
  }
  assert.equal(qa.estimate(own,board,true,'gunner',p),shares/pairs);
}
for(const career of ['draw','weaver','river','gunner']){
  const run=RiverRun.start('gun',13,career);RiverRun.openFirstTable(run);
  const legacy=RiverGame.start({career:'gunner'});legacy.career=career;delete legacy.deckMode;
  if(career==='weaver'){legacy.heroCards.push(...legacy.deck.splice(-2));legacy.bossCards.push(...legacy.deck.splice(-2));}
  if(career==='draw')legacy.heroCards.push(legacy.deck.pop());
  run.battle=legacy;const before=JSON.stringify([legacy.heroCards,legacy.bossCards,legacy.deck,legacy.pot]);
  const restored=RiverRun.restore(JSON.parse(JSON.stringify(run))).battle;
  assert.equal(RiverDeck.forHand(restored).id,'short');
  assert.equal(JSON.stringify([restored.heroCards,restored.bossCards,restored.deck,restored.pot]),before);
  qa.nextHand(restored);assert.equal(restored.deckMode,RiverDeck.forCareer(career).id);
  assert.equal(restored.heroCards.length+restored.bossCards.length+restored.deck.length,RiverDeck.forCareer(career).cards.length);
}
console.log('PASS 600 deals, both seats, mode-specific scoring, ace & kickers, split caches, 2+3 hands, low-rank outs, exact river equity and saved-hand migration.');
