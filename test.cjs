const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/dist/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const ctx=vm.createContext({});vm.runInContext(script.split('const $=')[0]+`\nthis.rules={START_SQUARE,coord,outcome,ladders,snakes,dicePose,diceTransform,diceSpinTarget,normalizeSettings,makePlayers,pieceOffsets,nextTurn,createSoundEngine,SOUND_EVENTS,turnAnnouncement,createVoiceAnnouncer};`,ctx);
const {START_SQUARE,coord,outcome,ladders,snakes,dicePose,diceTransform,diceSpinTarget,normalizeSettings,makePlayers,pieceOffsets,nextTurn,createSoundEngine,SOUND_EVENTS,turnAnnouncement,createVoiceAnnouncer}=ctx.rules;
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(coord(1)),{x:62.5,y:937.5});assert.deepEqual(plain(coord(8)),{x:937.5,y:937.5});assert.deepEqual(plain(coord(9)),{x:937.5,y:812.5});assert.deepEqual(plain(coord(64)),{x:62.5,y:62.5});
assert.equal(new Set(Array.from({length:64},(_,i)=>JSON.stringify(coord(i+1)))).size,64);
for(const [a,b] of Object.entries(ladders)){assert.ok(+a<b);assert.equal(outcome(+a-1,1).to,b);assert.equal(outcome(+a-1,1).type,'ladder');assert.ok(!snakes[b]&&!ladders[b]);}
for(const [a,b] of Object.entries(snakes)){assert.ok(+a>b);assert.equal(outcome(+a-1,1).to,b);assert.equal(outcome(+a-1,1).type,'snake');assert.ok(!snakes[b]&&!ladders[b]);}
// Regression: every jump must slope diagonally, with both orientations per type.
assert.equal(Object.keys(ladders).length,5);assert.equal(Object.keys(snakes).length,5);
const ends=new Set();
for(const group of [ladders,snakes]){
  const directions=new Set();
  for(const [a,b] of Object.entries(group)){
    const p=coord(+a),q=coord(b);
    assert.notEqual(p.x,q.x,'Vertical jump: '+a+' → '+b);
    assert.notEqual(p.y,q.y,'Horizontal jump: '+a+' → '+b);
    directions.add(Math.sign(q.x-p.x));
    for(const n of [+a,b]){assert.ok(n>1&&n<64&&!ends.has(n),'Invalid or duplicate endpoint: '+n);ends.add(n);}
  }
  assert.equal(directions.size,2,'Need jumps sloping both ways');
}
assert.equal(START_SQUARE,1);assert.equal(outcome(START_SQUARE,1).to,2);
assert.equal(outcome(START_SQUARE,5).to,ladders[6]);
assert.match(html,/<h1>[^<]*<span class="version">v1\.7<\/span><\/h1>/);
assert.match(html,/<title>Snakes & Ladders v1\.7<\/title>/);assert.equal(outcome(61,3).type,'win');assert.equal(outcome(63,2).type,'overshoot');
for(let p=START_SQUARE;p<64;p++)for(let d=1;d<=6;d++){const r=outcome(p,d);assert.ok(r.to>=START_SQUARE&&r.to<=64);assert.ok(r.land>=START_SQUARE&&r.land<=64);}
// Verify all six cube faces have the correct pips and end poses.
const expected=[[0,0,0],[-90,0,0],[0,-90,0],[0,90,0],[90,0,0],[0,180,0]];
for(let v=1;v<=6;v++){
  assert.deepEqual(plain(dicePose(v)),expected[v-1]);
  const final=diceSpinTarget(v);
  for(let axis=0;axis<3;axis++)assert.equal(Math.abs(final[axis]-dicePose(v)[axis])%360,0);
  const face=html.match(new RegExp('data-face="'+v+'">([\\s\\S]*?)</div>'))[1];
  assert.equal((face.match(/class="dice-pip"/g)||[]).length,v);
  assert.match(diceTransform(final),/^rotateX\(-?\d+deg\) rotateY\(-?\d+deg\) rotateZ\(-?\d+deg\)$/);
}
// Player configuration and turn order regressions.
for(let count=1;count<=4;count++){
  const roster=makePlayers({count});
  assert.equal(roster.length,count===1?2:count);
  assert.equal(roster.filter(p=>p.computer).length,count===1?1:0);
  assert.equal(new Set(roster.map(p=>p.color)).size,roster.length);
  for(let i=0;i<roster.length;i++)assert.equal(nextTurn(i,roster.length),(i+1)%roster.length);
}
assert.equal(normalizeSettings({count:9}).count,2);
assert.equal(normalizeSettings({profiles:[{name:'  Маруся  ',avatar:'bad'}]}).profiles[0].name,'Маруся');
assert.equal(normalizeSettings({profiles:[{name:'  ',avatar:'bad'}]}).profiles[0].name,'Player 1');
for(let count=1;count<=4;count++){
  const offsets=pieceOffsets(count);
  assert.equal(offsets.length,count);
  assert.equal(new Set(offsets.map(JSON.stringify)).size,count);
  for(const [x,y] of offsets)assert.ok(Math.abs(x)+(count>=3?23.5:29)<=62.5&&Math.abs(y)+(count>=3?23.5:29)<=62.5);
}
// Test audio scheduling without requiring speakers or a browser.
const sources=[];const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},disconnect(){}});
const source=()=>{const n={...node(),starts:[],stops:[],start(t){this.starts.push(t);},stop(t){this.stops.push(t);}};sources.push(n);return n;};
const audio={state:'running',currentTime:0,sampleRate:48000,destination:{},createGain:node,createOscillator:source,createBufferSource:source,createBiquadFilter:node,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})};
let created=0;const sound=createSoundEngine(()=>{created++;return audio;});
sound.play('roll');assert.equal(created,0);sound.unlock();assert.equal(created,1);
for(const event of SOUND_EVENTS){const before=sources.length;sound.play(event);assert.ok(sources.length>before,event+' must schedule sound');}
sound.setEnabled(false);const before=sources.length;sound.play('win');assert.equal(sources.length,before);assert.ok(sources.every(s=>s.stops.length>=2));
sound.setEnabled(true);sound.unlock();sound.play('step');assert.ok(sources.length>before);assert.equal(created,1);
const silent=createSoundEngine(()=>{throw Error('unavailable');});silent.unlock();silent.play('win');
assert.match(html,/id="soundToggle"/);
// Announcements identify the actual player, distinguish duplicate names, and use matching language.
const russianRoster=makePlayers({count:1,profiles:[{name:'Маруся'}]});
assert.deepEqual(plain(turnAnnouncement(russianRoster,0)),{text:'Маруся, твой ход!',lang:'ru-RU'});
assert.deepEqual(plain(turnAnnouncement(russianRoster,1)),{text:'Ход компьютера!',lang:'ru-RU'});
const englishRoster=makePlayers({count:4,profiles:[{name:'Ivan'},{name:'Anna'},{name:'Ivan'},{name:'Sofia'}]});
assert.equal(turnAnnouncement(englishRoster,2).text,'Ivan, player 3, your turn!');
assert.equal(turnAnnouncement(englishRoster,3).text,'Sofia, your turn!');
let spoken=[],cancels=0,clock=0,scheduled=[];
const localVoice={lang:'ru-RU',localService:true};
const fakeSynth={getVoices:()=>[localVoice],speak:u=>spoken.push(u),cancel:()=>cancels++};
const announcer=createVoiceAnnouncer(fakeSynth,text=>({text}),fn=>{scheduled.push(fn);return fn;},fn=>{scheduled=scheduled.filter(f=>f!==fn);},()=>clock);
const first=announcer.say('0','Маруся, твой ход!','ru-RU');
assert.equal(spoken.length,1);assert.equal(spoken[0].voice,localVoice);
assert.equal(announcer.say('0','Маруся, твой ход!','ru-RU',true),first);
spoken[0].onend();announcer.say('0','Маруся, твой ход!','ru-RU',true);assert.equal(spoken.length,1);
clock=3000;announcer.say('0','Маруся, твой ход!','ru-RU',true);assert.equal(spoken.length,2);
announcer.stop();assert.equal(scheduled.length,0);assert.ok(cancels>0);
announcer.say('1','Ivan, your turn!','en-GB');assert.equal(spoken.length,3);scheduled[0]();assert.equal(scheduled.length,0);
createVoiceAnnouncer(null,null,()=>{},()=>{}).say('1','Unavailable','en-GB');
console.log('PASS: JavaScript syntax, 64 unique board squares, 10 jumps, exact finish and all 378 playable move combinations; all 10 jumps diagonal; six cube faces; player setup, turn order and piece spacing; six audio events, mute and cancellation; turn announcements and speech timeout.');
