const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/dist/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const ctx=vm.createContext({});vm.runInContext(script.split('const $=')[0]+`\nthis.rules={START_SQUARE,coord,outcome,ladders,snakes,dicePose,diceTransform,diceSpinTarget};`,ctx);
const {START_SQUARE,coord,outcome,ladders,snakes,dicePose,diceTransform,diceSpinTarget}=ctx.rules;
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
assert.match(html,/<h1>[^<]*<span class="version">v1\.4<\/span><\/h1>/);
assert.match(html,/<title>Snakes & Ladders v1\.4<\/title>/);assert.equal(outcome(61,3).type,'win');assert.equal(outcome(63,2).type,'overshoot');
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
console.log('PASS: JavaScript syntax, 64 unique board squares, 10 jumps, exact finish and all 378 playable move combinations; all 10 jumps diagonal; six correct cube faces and spin endpoints.');
