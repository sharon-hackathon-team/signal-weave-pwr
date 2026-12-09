import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {levels,session,complete,route,countPaths} from '../../engine.mjs';
import oracle from './weave-oracle.cjs';
const base=new URL('../../',import.meta.url);
test('actual engine matches independent path oracle for every legal prefix',()=>{
 let visited=0,traps=0;
 for(const l of levels){
  const walk=(state,prefix)=>{
   visited++;
   const paths=oracle.suffixSolutions(l.queue,l.A,l.B,prefix);
   assert.equal(countPaths(l,state),paths.length,l.title+': '+prefix);
   if(complete(l,state))return;
   if(['A','B'].every(x=>l[x][state[x.toLowerCase()]]===l.queue[state.a+state.b]) && paths.length===1)traps++;
   for(const x of ['A','B']){
    const next=route(l,state,x);
    if(next.jam)assert.deepEqual([next.a,next.b],[state.a,state.b]);
    else walk(next,prefix+x);
   }
  };
  walk(session(l).state,'');
 }
 assert.ok(visited>=24); assert.ok(traps>=1);
});
test('actual engine: first move A is legal but dead-ends; undo jam then undo send; recover to win and clear win',()=>{
 const l=levels[0]; const game=session(l);
 assert.deepEqual(oracle.firstTokenTraps(l.queue,l.A,l.B),['A']);
 const fresh=game.state;
 const moved=game.send('A');
 assert.equal(moved.a,1);assert.equal(moved.jam,null);assert.equal(countPaths(l,moved),0);
 const jam=game.send('B');assert.deepEqual(jam.jam,{lane:'B',received:'R',expected:'D'});
 assert.strictEqual(game.send('A'),jam);
 assert.strictEqual(game.undo(),moved);assert.strictEqual(game.undo(),fresh);
 for(const command of 'BBAA')game.send(command);
 assert.equal(complete(l,game.state),true);
 game.undo();assert.equal(complete(l,game.state),false);
 game.send('A');assert.equal(complete(l,game.state),true);
 game.restart();assert.equal(complete(l,game.state),false);assert.equal(game.canUndo,false);
});
function fakeDOM(){
 class E{
  constructor(id){this.id=id;this.attrs={};this.events={};this.dataset={};this.children=[];}
  get textContent(){return (this.text??'')+this.children.map(child=>child.textContent).join('');}
  set textContent(v){this.text=v;this.children=[];}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;}
  addEventListener(k,v){this.events[k]=v;}
  focus(){this.focused=true;}
  click(){this.events.click?.();}
 }
 const html=readFileSync(new URL('index.html',base),'utf8');
 const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,new E(id)]));
 const doc={events:{},getElementById:id=>nodes[id],createElement:tag=>new E(tag),createTextNode:textContent=>({textContent}),addEventListener(k,v){this.events[k]=v;}};
 const key=(letter, options={}, inside=true)=>{
  let prevented=false;
  const event={key:letter,target:nodes.a,shiftKey:false,repeat:false,preventDefault(){prevented=true;},...options};
  if(inside)nodes.desk.events.keydown?.(event);
  doc.events.keydown?.(event);
  return prevented;
 };
 return {html,nodes,doc,key};
}
test('actual UI module: named text packet, live status, keyboard, rewind and success clear',async()=>{
 const {html,nodes:n,doc,key}=fakeDOM();globalThis.document=doc;
 try{
  await import(new URL('ui.mjs',base));
  assert.match(html,/<p id="status" role="status"/);
  assert.match(html,/<section id="desk"[^>]*aria-describedby="shortcuts"[^>]*tabindex="0"/);
  assert.equal(key('a',{},false),false,'outside desk must not act');
  assert.match(n.position.textContent,/Dot.*4 remaining/);
  assert.match(n.queue.children[0].textContent,/Dot/);
  assert.equal(n.queue.children[0].children[0].attrs['aria-hidden'],'true');
  assert.match(n.status.textContent,/Incoming Dot.*A needs Dot.*B needs Dot/);
  assert.equal(key('b',{ctrlKey:true}),false);
  assert.equal(key('b',{repeat:true}),false);
  assert.equal(key('b',{target:{matches:()=>true}}),false);
  assert.equal(key('A'),true);
  assert.match(n.status.textContent,/Sent Dot to A.*Neither receiver can take Ring/);
  assert.equal(key('b'),true);
  assert.match(n.status.textContent,/Jam: Ring cannot go to B/);
  assert.equal(n.next.hidden,true);
  key('z'); key('z');
  assert.match(n.position.textContent,/Dot.*4 remaining/);
  for(const k of 'bbaa')key(k);
  assert.equal(n.status.dataset.mode,'won');
  assert.equal(n.next.hidden,false);
  key('z');
  assert.notEqual(n.status.dataset.mode,'won');
  assert.doesNotMatch(n.status.textContent,/decoded/);
  assert.equal(n.next.hidden,true);
  key('a'); n.next.click();
  assert.match(n.level.textContent,/2/);
  assert.equal(n.title.focused,true);
  key('r'); assert.match(n.status.textContent,/Puzzle restarted/);
 }finally{delete globalThis.document;}
});

test('both later levels have a delayed tempting branch, not forced matching',()=>{
 const branch=(l)=>{
  const winner=oracle.suffixSolutions(l.queue,l.A,l.B);
  assert.equal(winner.length,1);
  const delayed=[];
  function scan(p,a,b){
   if(a+b===l.queue.length)return;
   const allow=['A','B'].filter(x=>l[x][x==='A'?a:b]===l.queue[a+b]);
   for(const x of allow){
    const y=p+x;
    const u=a+(x==='A'),v=b+(x==='B');
    if(allow.length===2 && winner.some(w=>w.startsWith(p)) && !winner.some(w=>w.startsWith(y))){
     const open=(i,j)=>Math.max(0,...['A','B'].filter(k=>
       i+j<l.queue.length && l[k][k==='A'?i:j]===l.queue[i+j]
     ).map(k=>1+open(i+(k==='A'),j+(k==='B'))));
     if(open(u,v)>=2)delayed.push(y);
    }
    scan(y,u,v);
   }
  }
  scan('',0,0);
  assert.ok(delayed.length>=1,l.title);
 };
 levels.slice(1).forEach(branch);
});
