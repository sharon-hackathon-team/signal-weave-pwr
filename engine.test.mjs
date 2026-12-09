import test from 'node:test';
import assert from 'node:assert/strict';
import {symbols,levels,start,route,complete,countPaths,session} from './engine.mjs';
const reference=(l,a=0,b=0)=>{
 const incoming=l.queue[a+b];
 if(!incoming)return a===l.A.length && b===l.B.length ? [''] : [];
 return [
  ...(l.A[a]===incoming ? reference(l,a+1,b).map(x=>'A'+x) : []),
  ...(l.B[b]===incoming ? reference(l,a,b+1).map(x=>'B'+x) : []),
 ];
};
const survivingDepth=(l,a,b)=>{
 const head=l.queue[a+b];
 const future=[...(l.A[a] && l.A[a]===head?[survivingDepth(l,a+1,b)]:[]),
               ...(l.B[b] && l.B[b]===head?[survivingDepth(l,a,b+1)]:[])];
 return future.length?1+Math.max(...future):0;
};
for(const [i,l] of levels.entries())test('unique ordered solution reaches both targets: '+l.title,()=>{
 assert.equal([...l.queue].sort().join(''),[...(l.A+l.B)].sort().join(''));
 assert.ok([...l.queue].every(s=>Object.hasOwn(symbols,s)));
 const [solution,...extras]=reference(l);
 assert.ok(solution);assert.deepEqual(extras,[]);assert.equal(countPaths(l),1);
 const end=[...solution].reduce((s,lane)=>route(l,s,lane),start());
 assert.ok(complete(l,end));assert.equal(route(l,end,'A'),end);
 let s=start(),ambiguous=0,delay=0;
 for(const lane of solution){
   const incoming=l.queue[s.a+s.b];
   if(l.A[s.a]===incoming && l.B[s.b]===incoming){
     ambiguous++;
     const wrongA=s.a+Number(lane==='B'),wrongB=s.b+Number(lane==='A');
     assert.deepEqual(reference(l,wrongA,wrongB),[]);
     delay=Math.max(delay,survivingDepth(l,wrongA,wrongB));
   }
   s=route(l,s,lane);
 }
 if(i===0)assert.equal(ambiguous,1);
 if(i>0){assert.ok(ambiguous>=2);assert.ok(delay>=2);}
 console.log('Reference route length %s, ambiguous steps %s, delayed dead-end up to %s additional sends',solution.length,ambiguous,delay);
});
test('wrong receiver jams without consuming and prevents further sends',()=>{
 const l=levels[0],g=session(l);
 g.send('A');assert.equal(g.state.a,1);g.send('A');
 assert.deepEqual(g.state.jam,{lane:'A',received:'R',expected:'W'});
 assert.equal(g.state.a+g.state.b,1);
 const before=g.state;g.send('B');assert.equal(g.state,before);
 g.undo();assert.equal(g.state.jam,null);assert.equal(g.state.a+g.state.b,1);
 g.undo();assert.deepEqual(g.state,start());assert.equal(g.canUndo,false);
});
test('matching first send can dead-end, and Undo recovers',()=>{
 const l=levels[0],g=session(l);
 g.send('A');assert.equal(g.state.jam,null);assert.equal(countPaths(l,g.state),0);
 g.undo();g.send('B');assert.equal(countPaths(l,g.state),1);
});
test('empty receiver gives concrete reason; restart empties history',()=>{
 const l=levels[0],g=session(l);
 g.send('B');g.send('B');g.send('B');
 assert.deepEqual(g.state.jam,{lane:'B',received:'D',expected:null});
 g.restart();assert.deepEqual(g.state,start());assert.equal(g.canUndo,false);
});
test('invalid lane and undo without history do not mutate state',()=>{
 const g=session(levels[1]);const s=g.state;
 g.send('bad');assert.equal(g.state,s);g.undo();assert.equal(g.state,s);
});
