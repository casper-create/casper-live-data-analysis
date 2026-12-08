import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const html = await readFile(join(root, 'index.html'), 'utf8');

function extractFunction(name, dependencies = {}) {
  const start = html.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `${name} must exist`);
  const brace = html.indexOf('{', start);
  let depth = 0, end = -1;
  for (let i = brace; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}' && --depth === 0) { end = i + 1; break; }
  }
  assert.notEqual(end, -1, `${name} must be complete`);
  return new Function(...Object.keys(dependencies), `return (${html.slice(start, end)})`)(...Object.values(dependencies));
}

test('payout multiplier is derived from the actual Deriv quote', () => {
  const multiplier = extractFunction('quoteMultiplier');
  assert.equal(multiplier({ ask_price: 1, payout: 9.5 }), 9.5);
  assert.equal(multiplier({ ask_price: 2, payout: 19 }), 9.5);
  assert.equal(multiplier({ ask_price: 0, payout: 9.5 }), null);
  assert.equal(multiplier({ ask_price: 1, payout: 0 }), null);
  assert.equal(multiplier({ ask_price: 'bad', payout: 9.5 }), null);
});

test('every automated non-Matches card must meet or exceed the live Matches multiplier', () => {
  const multiplier = extractFunction('quoteMultiplier');
  const meets = extractFunction('meetsMatchesPayoutReference', { quoteMultiplier: multiplier });
  assert.equal(meets({ ask_price: 1, payout: 9.5 }, 9.5), true);
  assert.equal(meets({ ask_price: 1, payout: 10 }, 9.5), true);
  assert.equal(meets({ ask_price: 1, payout: 9.49 }, 9.5), false);
  assert.equal(meets({ ask_price: 0, payout: 20 }, 9.5), false);
  assert.equal(meets({ ask_price: 1, payout: 9.5 }, null), false);
});

test('Matches reference is sourced from a fresh live DIGITMATCH quote and real walk-forward evidence', () => {
  assert.match(html, /requestProposal\(m,candidate,stake,"matches-reference"\)/);
  assert.match(html, /const multiplier=quoteMultiplier\(quote\)/);
  assert.match(html, /evidence\.n<100/);
  assert.match(html, /evidence\.lower<=0\.10/);
  assert.match(html, /95% confidence test above the 10% baseline/);
  assert.match(html, /MATCHES_REFERENCE_TTL_MS=1500/);
});

test('history refresh preserves market objects and distinct same-second tick prices', () => {
  assert.match(html, /const previous=new Map\(markets\)/);
  assert.match(html, /const prior=previous\.get\(fresh\.symbol\)/);
  assert.match(html, /const key=String\(t\.epoch\)\+"\|"\+String\(t\.quote\)/);
  assert.match(html, /m\.historyReady=m\.ticks\.length>=100/);
  assert.match(html, /if\(!m\.historyReady&&m\.ticks\.length>=100\)\{m\.historyReady=true;seedMachineFromHistory\(m\);rebuildTests\(m\)/);
});

test('proposal traffic is bounded and backed off after Deriv rate limits', () => {
  assert.match(html, /PROPOSAL_QUEUE_LIMIT=60/);
  assert.match(html, /PROPOSAL_MIN_GAP_MS=220/);
  assert.match(html, /proposalCooldownMs=Math\.min\(12000/);
  assert.match(html, /return enqueueProposal\(async function\(\)/);
});

test('all eight specialist engines and their contract strategies remain defined', () => {
  for (const id of ['rise','parity','mix','smart','matches','over8','tickstrike','autoswitch']) {
    assert.match(html, new RegExp(`\\b${id}\\s*:`));
  }
  assert.match(html, /Auto Switcher remains pinned to its one manually selected market/);
  assert.match(html, /contract_type:c\.contractType/);
});
