import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fuseRankings } from '../../src/core/retrieval/fusion.ts';

test('fusion ranks an item found by both rankings above items found by one', () => {
  assert.deepEqual(fuseRankings([['a', 'b'], ['c', 'b']]), ['b', 'a', 'c']);
});

test('fusion of a single ranking keeps its order', () => {
  assert.deepEqual(fuseRankings([['x', 'y', 'z']]), ['x', 'y', 'z']);
});

test('fusion of nothing is empty', () => {
  assert.deepEqual(fuseRankings([]), []);
});
