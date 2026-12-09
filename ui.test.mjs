import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const nodes=new Map();
function node(){return {textContent:'',attrs:{},dataset:{},children:[],events:{},
 setAttribute(k,v){this.attrs[k]=v;},
 addEventListener(k,fn){this.events[k]=fn;},
 append(...items){this.children.push(...items);},
 replaceChildren(...items){this.children=items;},
 focus(){this.focused=true;}
};}
const get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
globalThis.document={getElementById:get,createElement:node,createTextNode:x=>x,addEventListener:(k,f)=>get('document').addEventListener(k,f)};
await import('./ui.mjs');
const click=id=>get(id).events.click();
const key=(key,options={})=>get('desk').events.keydown({key,preventDefault(){},...options});
test('first paint, dead-end recovery, jam recovery, completion and transition',()=>{
 assert.match(get('status').textContent,/Incoming Dot. A needs Dot; B needs Dot/);
 assert.equal(get('queue').children[0].attrs['aria-current'],'step');
 key('a',{ctrlKey:true});key('a',{repeat:true});
 assert.match(get('position').textContent,/4 remaining/);
 key('a');assert.match(get('status').textContent,/Neither receiver can take Ring/);
 click('a');assert.match(get('status').textContent,/Jam: Ring cannot go to A. It needs Diamond/);
 assert.match(get('position').textContent,/3 remaining/);
 key('z');assert.match(get('status').textContent,/Neither receiver can take/);
 key('z');assert.match(get('position').textContent,/4 remaining/);
 key('b');key('b');key('a');key('a');
 assert.match(get('status').textContent,/Both messages decoded/);
 assert.equal(get('next').hidden,false);
 click('next');assert.match(get('level').textContent,/2/);assert.equal(get('title').focused,true);
 key('r');assert.match(get('status').textContent,/Puzzle restarted/);
});
test('static accessibility hooks and motion settings exist',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
 assert.match(html,/role="status" aria-atomic="true"/);
 assert.equal(get('document').events.keydown,undefined);
 assert.match(html,/id="desk"[^>]*tabindex="0"/);
 assert.match(html,/aria-describedby="next-a"/);
 assert.match(html,/aria-describedby="next-b"/);
 assert.match(css,/min-height:44px/);
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)/);
});
test('two delayed dead ends retain different factual histories; jam and undo do not add false sends',()=>{
 key('r');
 for(const k of 'babba')key(k);
 const snapshot=()=>get('trail').children.map(n=>n.textContent);
 const first=snapshot();
 assert.equal(first.length,5);
 assert.match(first[2],/→ B \(both matched\)/);
 assert.match(get('status').textContent,/Neither receiver/);
 key('a');assert.deepEqual(snapshot(),first);
 key('z');assert.deepEqual(snapshot(),first);
 key('z');assert.deepEqual(snapshot(),first.slice(0,4));
 key('r');assert.deepEqual(snapshot(),[]);
 for(const k of 'bbaba')key(k);
 assert.notDeepEqual(snapshot(),first);
 assert.match(get('status').textContent,/Neither receiver/);
});
