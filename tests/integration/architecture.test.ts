import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');
const page = () => read('../../docs/architecture.html');

test('the file has Architecture and Tradeoffs tabs with keyboard support', async () => {
  const html = await page();
  for (const s of ['tablist', 'tabpanel', 'aria-selected', 'Architecture', 'Tradeoffs', 'ArrowRight', 'ArrowLeft', 'Home', 'End']) {
    assert.match(html, new RegExp(s));
  }
});

test('the diagram is an inline SVG with a title and a description', async () => {
  const html = await page();
  assert.match(html, /<svg[^>]*role="img"/);
  assert.match(html, /<svg[\s\S]*<title[\s\S]*<desc[\s\S]*<\/svg>/);
});

test('the diagram names every stage and component', async () => {
  const html = await page();
  for (const s of ['Extract', 'Retrieve', 'Resolve', 'Verify', 'Knowledge base', 'Disk cache', 'POST /resolve', 'Evals']) {
    assert.match(html, new RegExp(s));
  }
});

test('the file loads nothing from the network and has no web addresses', async () => {
  const html = await page();
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /@import/);
  assert.doesNotMatch(html, /<script[^>]*\ssrc=/i);
  assert.doesNotMatch(html, /sk-ant/);
  assert.doesNotMatch(html, /KNOWLEDGE_BASE_URL\s*=/);
});

test('every decision number in the file exists in the decision log', async () => {
  const html = await page();
  const log = await read('../../specs/001-ticket-resolution/decisions.md');
  const used = [...new Set([...html.matchAll(/\bD(\d+)\b/g)].map((m) => m[1]))];
  assert.ok(used.length > 0);
  for (const n of used) {
    assert.match(log, new RegExp(`^## D${n}\\.`, 'm'), `D${n} is not in the decision log`);
  }
});

test('every area in the design decisions table is on the Tradeoffs tab', async () => {
  const html = await page();
  const design = await read('../../docs/design.md');
  const table = design.split('## Decisions and alternatives')[1].split('\n## ')[0];
  const areas = table
    .split('\n')
    .filter((l) => l.startsWith('|') && !l.startsWith('| Area') && !l.startsWith('|---'))
    .map((l) => l.split('|')[1].replace(/\(D[^)]*\)/, '').trim());
  assert.ok(areas.length >= 10);
  for (const a of areas) assert.ok(html.includes(a), `missing area: ${a}`);
});

test('the file lists what changes in production', async () => {
  const html = await page();
  assert.match(html, /What changes in production/);
  assert.match(html, /Reranker/);
});

test('the file has a Performance tab comparing hybrid and all articles', async () => {
  const html = await page();
  for (const s of ['Performance', 'Hybrid', 'All 27 articles', '37 of 37']) {
    assert.match(html, new RegExp(s));
  }
});

test('every performance number also appears in docs/design.md', async () => {
  const html = await page();
  const design = await read('../../docs/design.md');
  for (const n of ['122,125', '445,380', '$0.41', '$1.06', '$0.011', '$0.029']) {
    assert.ok(html.includes(n), `file is missing ${n}`);
    assert.ok(design.includes(n), `design.md is missing ${n}`);
  }
});

test('the Requirements tab gives every requirement a status', async () => {
  const html = await page();
  const statuses = html.match(/data-status="/g) ?? [];
  assert.ok(statuses.length >= 13, `only ${statuses.length} requirement rows`);
  assert.match(html, /Achieved/);
  assert.match(html, /Open items/);
  assert.match(html, /status\[data-status="open"\]/);
  assert.match(html, /id="tab-req"/);
});

test('the Requirements tab covers the headline requirements', async () => {
  const html = await page();
  for (const s of ['Mastra', 'Anthropic', 'ticket_info', 'npm run resolve', '34']) {
    assert.ok(html.includes(s), `missing ${s}`);
  }
});

test('every file path in the Requirements tab exists', async () => {
  const html = await page();
  const panel = html.split('id="panel-req"')[1];
  assert.ok(panel, 'no Requirements panel');
  const paths = [...panel.matchAll(/<code>([^<\s]+)<\/code>/g)]
    .map((m) => m[1])
    .filter((t) => /(\.md|\.json|\.ts|\.html|\/)$/.test(t) && !t.startsWith('@'));
  assert.ok(paths.length >= 5, 'expected several file paths');
  for (const p of paths) {
    await access(new URL(`../../${p}`, import.meta.url)).catch(() => assert.fail(`missing path: ${p}`));
  }
});
