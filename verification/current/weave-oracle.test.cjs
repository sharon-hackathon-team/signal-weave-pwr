'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { suffixSolutions, firstTokenTraps } = require('./weave-oracle.cjs');
test('shows why a syntactically legal first move can be non-winning', () => {
  assert.deepEqual(suffixSolutions(['X','Z','X','Y'], ['X','Y'], ['X','Z'], 'A'), []);
  assert.deepEqual(suffixSolutions(['X','Z','X','Y'], ['X','Y'], ['X','Z'], 'B'), ['BBAA']);
  assert.deepEqual(firstTokenTraps(['X','Z','X','Y'], ['X','Y'], ['X','Z']), ['A']);
});
test('discards invalid and out of bounds routes', () => {
  assert.deepEqual(suffixSolutions(['X','Y'], ['Y'], ['X'], 'A'), []);
  assert.deepEqual(suffixSolutions(['X','Y'], ['Y'], ['X'], 'BAA'), []);
});
test('does not mistake harmless symmetry for a trap', () => {
  assert.deepEqual(suffixSolutions(['X','X'], ['X'], ['X']), ['AB','BA']);
  assert.deepEqual(firstTokenTraps(['X','X'], ['X'], ['X']), []);
});
