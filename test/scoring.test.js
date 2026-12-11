import assert from 'node:assert';
import { scoreToken } from '../lib/scoring.js';
import { sampleTokens } from '../lib/coingecko.js';

const tokens = await sampleTokens();
const by = Object.fromEntries(tokens.map(t => [t.symbol, scoreToken(t)]));
assert.equal(by.STEADY.verdict, 'WATCH');
assert.equal(by.PUMPX.verdict, 'AVOID');
assert.equal(by.GHOST.verdict, 'AVOID');
assert.equal(by.WASH.verdict, 'AVOID');
assert.ok(by.STEADY.total > by.MID.total, 'steady beats midcap');
for (const [sym, s] of Object.entries(by)) {
  assert.equal(s.signals.length, 5, sym);
  assert.ok(s.total >= 0 && s.total <= 100, sym);
}
console.log('scoring tests OK', Object.fromEntries(Object.entries(by).map(([k, v]) => [k, `${v.verdict} ${v.total}`])));
