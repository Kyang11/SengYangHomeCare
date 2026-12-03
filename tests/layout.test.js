const { test } = require('node:test');
const assert = require('node:assert/strict');
const { applyChanges } = require('../api/_lib/store');
test('layout saves retain text and validate numeric dimensions', () => {
  const content = { pages: {} };
  applyChanges(content, { index: { 't:0': { o: 'Title', h: '<b>Title</b>', layout: { x: 40, y: -20, width: 60, height: 80 } } } });
  assert.deepEqual(content.pages.index['t:0'].layout, { x: 40, y: -20, width: 60, height: 80 });
  applyChanges(content, { index: { 't:1': { o: 'Button', h: 'Button', layout: { x: 1e9, y: -1e9, width: 500, height: -1 } } } });
  assert.deepEqual(content.pages.index['t:1'].layout, { x: 2000, y: -2000, width: 100, height: 24 });
  applyChanges(content, { index: { 't:2': { o: 'Text', h: 'Text', layout: { x: 'url(evil)', y: 0, width: 50, height: 30 } } } });
  assert.equal(content.pages.index['t:2'].layout, undefined);
  applyChanges(content, { index: { 't:0': null } });
  assert.equal(content.pages.index['t:0'], undefined);
});

test('inserted templates save sanitized text and reject unsafe section values', () => {
  const content = { pages: {} };
  applyChanges(content, { index: { 'b:10': { o: 'template', h: '<strong>New card</strong><script>bad()</script>', template: 'card', section: 1 } } });
  assert.equal(content.pages.index['b:10'].h, '<strong>New card</strong>');
  assert.equal(content.pages.index['b:10'].section, 1);
  applyChanges(content, { index: { 'b:11': { o: 'template', h: 'Bad', template: 'script', section: -1 } } });
  assert.equal(content.pages.index['b:11'], undefined);
  applyChanges(content, { index: { 'b:10': null } });
  assert.equal(content.pages.index, undefined);
});

test('custom font sizes preserve decimal values and reject CSS injection', () => {
  const content = { pages: {} };
  applyChanges(content, { index: { 't:0': { o: 'Text', h: 'Text', fontSize: 27.5 }, 't:1': { o: 'Text', h: 'Text', fontSize: 'url(evil)' }, 't:2': { o: 'Text', h: 'Text', fontSize: 0 } } });
  assert.equal(content.pages.index['t:0'].fontSize, 27.5);
  assert.equal(content.pages.index['t:1'].fontSize, undefined);
  assert.equal(content.pages.index['t:2'].fontSize, undefined);
});
