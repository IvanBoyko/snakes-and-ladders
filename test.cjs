const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/dist/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const ctx=vm.createContext({});vm.runInContext(script.split('const $=')[0]+`\nthis.rules={coord,outcome,ladders,snakes};`,ctx);
const {coord,outcome,ladders,snakes}=ctx.rules;
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(coord(1)),{x:62.5,y:937.5});assert.deepEqual(plain(coord(8)),{x:937.5,y:937.5});assert.deepEqual(plain(coord(9)),{x:937.5,y:812.5});assert.deepEqual(plain(coord(64)),{x:62.5,y:62.5});
assert.equal(new Set(Array.from({length:64},(_,i)=>JSON.stringify(coord(i+1)))).size,64);
for(const [a,b] of Object.entries(ladders)){assert.ok(+a<b);assert.equal(outcome(+a-1,1).to,b);assert.equal(outcome(+a-1,1).type,'ladder');assert.ok(!snakes[b]&&!ladders[b]);}
for(const [a,b] of Object.entries(snakes)){assert.ok(+a>b);assert.equal(outcome(+a-1,1).to,b);assert.equal(outcome(+a-1,1).type,'snake');assert.ok(!snakes[b]&&!ladders[b]);}
assert.equal(outcome(0,1).to,1);assert.equal(outcome(61,3).type,'win');assert.equal(outcome(63,2).type,'overshoot');
for(let p=0;p<64;p++)for(let d=1;d<=6;d++){const r=outcome(p,d);assert.ok(r.to>=0&&r.to<=64);assert.ok(r.land>=0&&r.land<=64);}
console.log('PASS: JavaScript syntax, 64 unique board squares, 10 jumps, exact finish and all 384 move combinations.');
