'use strict';
// Reviewer reference for the rules without a buffer: assign every queued
// symbol to a lane's next required position. No production module reused.
function suffixSolutions(incoming, targetA, targetB, prefix = '', max = 128) {
  if (incoming.length !== targetA.length + targetB.length) return [];
  let a = 0;
  let b = 0;
  for (const [i, lane] of [...prefix].entries()) {
    if (i >= incoming.length) return [];
    if (lane === 'A' && a < targetA.length && targetA[a] === incoming[i]) a++;
    else if (lane === 'B' && b < targetB.length && targetB[b] === incoming[i]) b++;
    else return [];
  }
  const out = [];
  const walk = (i, j, path) => {
    if (out.length === max) return;
    const k = i + j;
    if (k === incoming.length) { out.push(path); return; }
    if (i < targetA.length && targetA[i] === incoming[k]) walk(i + 1, j, path + 'A');
    if (j < targetB.length && targetB[j] === incoming[k]) walk(i, j + 1, path + 'B');
  };
  walk(a, b, prefix);
  return out;
}
function firstTokenTraps(incoming, a, b) {
  return [['A', a], ['B', b]].filter(([lane, target]) =>
    target.length > 0 && target[0] === incoming[0] &&
    suffixSolutions(incoming, a, b, lane, 1).length === 0 &&
    suffixSolutions(incoming, a, b, lane === 'A' ? 'B' : 'A', 1).length === 1
  ).map(([lane]) => lane);
}
module.exports = { suffixSolutions, firstTokenTraps };
