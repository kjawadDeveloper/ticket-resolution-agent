import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pagePath = new URL('../../src/ui/index.html', import.meta.url);

test('the page has a ticket text area, a Process button and a script that posts to /resolve', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /<textarea/i);
  assert.match(html, /<button[^>]*>\s*Process\s*<\/button>/i);
  assert.match(html, /<script/i);
  assert.match(html, /fetch\(\s*['"`][^'"`]*\/resolve['"`]/);
  assert.match(html, /POST/);
});

test('the page shows the knowledge base date line and a saved-copy notice', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /Based on the knowledge base as of/);
  assert.match(html, /knowledgeBaseStale/);
});

test('the page never uses innerHTML', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.doesNotMatch(html, /innerHTML/);
});

test('the page has a mobile breakpoint', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /@media\s*\(max-width/);
});

test('the page submits on Ctrl or Cmd plus Enter', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /ctrlKey\s*\|\|\s*\w+\.metaKey/);
});

test('the textarea has an accessible label', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /<label[^>]*for="ticket"|<textarea[^>]*aria-label=/i);
});

test('the page has pill styles for both outcomes and all confidences', async () => {
  const html = await readFile(pagePath, 'utf8');
  for (const name of ['pill-resolved', 'pill-no-known-fix', 'pill-high', 'pill-medium', 'pill-low']) {
    assert.match(html, new RegExp(name));
  }
});

test('the page labels the triage note as not from the knowledge base', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /not from the knowledge base/i);
});

test('the page disables the button while a request is running', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /disabled\s*=\s*true/);
  assert.match(html, /disabled\s*=\s*false/);
});

test('the page has a loading skeleton style', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /\.skeleton/);
});

test('the page shows the full cited article fields', async () => {
  const html = await readFile(pagePath, 'utf8');
  for (const field of ['category', 'lastUpdated', 'symptoms', 'errorSignatures', 'rootCause', 'resolutionSteps', 'tags']) {
    assert.match(html, new RegExp(field));
  }
});

test('the page uses details for each article', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /createElement\(\s*['"]details['"]\s*\)|<details/);
});

test('the page has an ARIA tablist with tabs and panels', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /tablist/);
  assert.match(html, /['"]tab['"]/);
  assert.match(html, /tabpanel/);
  assert.match(html, /aria-selected/);
  assert.match(html, /aria-controls/);
});

test('the page supports arrow, Home and End keys on tabs', async () => {
  const html = await readFile(pagePath, 'utf8');
  for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) {
    assert.match(html, new RegExp(key));
  }
});

test('the page marks a saved-copy notice on the Notes tab', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /Notes/);
  assert.match(html, /tab-dot/);
});

test('the page names each panel from its tab', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /aria-labelledby/);
});

test('the tab strip scrolls inside itself on narrow screens', async () => {
  const html = await readFile(pagePath, 'utf8');
  assert.match(html, /\.tabs\s*\{[^}]*overflow-x/);
});
