export const symbols = Object.freeze({
  D:{name:'Dot', glyph:'●'}, R:{name:'Ring', glyph:'○'},
  B:{name:'Bar', glyph:'▬'}, W:{name:'Diamond', glyph:'◆'},
});
export const levels = Object.freeze([
  {title:'One signal, two destinations', queue:'DRDW', A:'DW', B:'DR'},
  {title:'The repeated pulse', queue:'BWWBWDBR', A:'WWBD', B:'BWBR'},
  {title:'The crossed messages', queue:'RBRRWRBBWD', A:'RBRWD', B:'RRWBB'},
].map(Object.freeze));
export const start = () => ({a:0, b:0, jam:null});
export const complete = (l,s) => s.a===l.A.length && s.b===l.B.length && !s.jam;
export function route(l,s,lane) {
  if (!['A','B'].includes(lane) || s.jam || complete(l,s)) return s;
  const slot=lane.toLowerCase(), packet=l.queue[s.a+s.b], expected=l[lane][s[slot]];
  return expected===packet && packet
    ? {...s,[slot]:s[slot]+1}
    : {...s,jam:{lane,received:packet,expected:expected??null}};
}
export function countPaths(l,s=start(),memo=new Map()) {
  if (s.jam) return 0;
  if (complete(l,s)) return 1;
  const key=s.a+':'+s.b;
  if (!memo.has(key)) memo.set(key, ['A','B'].reduce((n,x)=>n+countPaths(l,route(l,s,x),memo),0));
  return memo.get(key);
}
export function session(l) {
  const history=[];
  let state=start();
  return {
    get state(){return state;},
    get canUndo(){return history.length>0;},
    get trail(){
      return history.flatMap((pre,i)=>{
        const post=history[i+1]??state;
        if(pre.a===post.a && pre.b===post.b)return [];
        const packet=l.queue[pre.a+pre.b];
        return [{lane:post.a>pre.a?'A':'B',packet,choice:l.A[pre.a]===packet && l.B[pre.b]===packet}];
      });
    },
    send(lane){const next=route(l,state,lane);if(next!==state){history.push(state);state=next;}return state;},
    undo(){if(history.length)state=history.pop();return state;},
    restart(){history.length=0;state=start();return state;}
  };
}
