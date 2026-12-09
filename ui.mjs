import {levels, symbols, session, complete} from './engine.mjs';
const get=id=>document.getElementById(id);
let n=0, game=session(levels[n]);
const name=s=>symbols[s]?.name??'none';
function tile(symbol,mark){
  const node=document.createElement('li'), glyph=document.createElement('span');
  node.className='packet packet-'+symbol+(mark?' '+mark:'');
  glyph.textContent=symbols[symbol].glyph;glyph.setAttribute('aria-hidden','true');
  node.append(glyph,document.createTextNode(name(symbol)));
  if(mark==='active')node.setAttribute('aria-current','step');
  if(mark==='filled'){const done=document.createElement('span');done.className='sr-only';done.textContent=' (received)';node.append(done);}
  return node;
}
function render(message=''){
  const l=levels[n],{a,b,jam}=game.state,progress=a+b,finished=complete(l,game.state);
  get('level').textContent='PUZZLE '+(n+1)+' / '+levels.length;get('title').textContent=l.title;
  const incoming=l.queue.slice(progress);
  get('position').textContent=incoming.length?'Next: '+name(incoming[0])+' · '+incoming.length+' remaining':'All packets received';
  get('queue').replaceChildren(...[...incoming].map((x,i)=>tile(x,i?'':'active')));
  for(const [letter,count] of [['A',a],['B',b]]){
    const id=letter.toLowerCase(),target=l[letter];
    get('lane-'+id).replaceChildren(...[...target].map((x,i)=>tile(x,i<count?'filled':i===count?'active':'')));
    get('next-'+id).textContent=target[count]?'Next in '+letter+': '+name(target[count]):'Receiver '+letter+' complete';
    get(id).setAttribute('aria-disabled',String(!!jam||finished));
  }
  const trail=game.trail;
  get('trail-note').textContent=trail.length?'Both matched means either receiver could take that packet at the time.':'No packets sent yet.';
  get('trail').replaceChildren(...trail.map(({lane,packet,choice})=>{
    const entry=document.createElement('li');
    entry.textContent=name(packet)+' → '+lane+(choice?' (both matched)':'');
    return entry;
  }));
  get('undo').setAttribute('aria-disabled',String(!game.canUndo));
  get('restart').setAttribute('aria-disabled','false');
  get('next').hidden=!finished||n===levels.length-1;
  const packet=name(incoming[0]);
  const canSend=!!incoming && [l.A[a],l.B[b]].includes(incoming[0]);
  let status=message;
  if(finished)status=n===levels.length-1?'All three message pairs decoded. You can restart this puzzle.':'Both messages decoded. Next puzzle is available.';
  else if(jam)status='Jam: '+name(jam.received)+' cannot go to '+jam.lane+'. '+(jam.expected?'It needs '+name(jam.expected)+'.':'That receiver is full.')+' Undo without losing the packet.';
  else if(!canSend)status=(message?message+' ':'')+'Neither receiver can take '+packet+' next. Undo an earlier send and try the other route.';
  else status=(message?message+' ':'')+'Incoming '+packet+'. A needs '+name(l.A[a])+'; B needs '+name(l.B[b])+'.';
  get('status').dataset.mode=jam?'jam':finished?'won':!canSend?'jam':'normal';
  get('status').textContent=status;
}
function send(lane){const before=game.state;game.send(lane);if(before!==game.state)render('Sent '+name(levels[n].queue[before.a+before.b])+' to '+lane+'.');}
function undo(){if(game.canUndo){game.undo();render('Undone.');}}
function restart(){game.restart();render('Puzzle restarted.');}
function next(){if(n<levels.length-1 && complete(levels[n],game.state)){game=session(levels[++n]);render();get('title').tabIndex=-1;get('title').focus();}}
get('a').addEventListener('click',()=>send('A'));get('b').addEventListener('click',()=>send('B'));
get('undo').addEventListener('click',undo);get('restart').addEventListener('click',restart);get('next').addEventListener('click',next);
get('desk').addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented||e.target?.matches?.('input, textarea, select, [contenteditable=true]'))return;
  const key=e.key.toLowerCase();
  if(key==='a'||key==='b'){e.preventDefault();send(key.toUpperCase());}
  else if(key==='z'){e.preventDefault();undo();}
  else if(key==='r'){e.preventDefault();restart();}
});
render();
