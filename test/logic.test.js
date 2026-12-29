'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { explain, sentence } = require('../logic.js');

function ignored(gitignore, path) {
  return explain(gitignore, path).ignored;
}

test('a plain name matches at any depth', () => {
  assert.strictEqual(ignored('*.log', 'a.log'), true);
  assert.strictEqual(ignored('*.log', 'sub/dir/a.log'), true);
  assert.strictEqual(ignored('*.log', 'a.log.txt'), false);
});

test('a leading slash anchors to the repository root', () => {
  assert.strictEqual(ignored('/build', 'build'), true);
  assert.strictEqual(ignored('/build', 'build/app.js'), true);
  assert.strictEqual(ignored('/build', 'src/build'), false);
});

test('a trailing slash means a folder and everything under it', () => {
  assert.strictEqual(ignored('node_modules/', 'node_modules/pkg/index.js'), true);
  assert.strictEqual(ignored('node_modules/', 'node_modules'), true);
});

test('a later rule beats an earlier one', () => {
  const file = '*.log\n!important.log\n';
  assert.strictEqual(ignored(file, 'debug.log'), true);
  assert.strictEqual(ignored(file, 'important.log'), false);
  const reversed = '!important.log\n*.log\n';
  assert.strictEqual(ignored(reversed, 'important.log'), true);
});

test('the decision names the winning line', () => {
  const result = explain('# logs\n*.log\n!keep.log\n', 'keep.log');
  assert.strictEqual(result.decision.line, 3);
  assert.strictEqual(result.decision.negated, true);
  assert.strictEqual(result.matches.length, 2);
  assert.match(sentence(result), /line 3/);
});

test('double star matches any number of folders', () => {
  assert.strictEqual(ignored('**/temp', 'temp'), true);
  assert.strictEqual(ignored('**/temp', 'a/b/temp'), true);
  assert.strictEqual(ignored('docs/**/*.md', 'docs/a/b/c.md'), true);
  assert.strictEqual(ignored('docs/**/*.md', 'docs/c.md'), true);
  assert.strictEqual(ignored('docs/**/*.md', 'other/c.md'), false);
});

test('patterns with a slash are relative to the root', () => {
  assert.strictEqual(ignored('src/*.js', 'src/a.js'), true);
  assert.strictEqual(ignored('src/*.js', 'src/deep/a.js'), false);
  assert.strictEqual(ignored('src/*.js', 'lib/src/a.js'), false);
});

test('comments, blank lines and windows endings are handled', () => {
  const result = explain('# nothing here\r\n\r\n*.tmp\r\n', 'x.tmp');
  assert.strictEqual(result.ignored, true);
  assert.strictEqual(result.decision.line, 3);
});

test('an empty path is not a decision', () => {
  const result = explain('*.log', '   ');
  assert.strictEqual(result.empty, true);
  assert.strictEqual(sentence(result), 'Type a path to check.');
});

test('paths are normalised before matching', () => {
  assert.strictEqual(ignored('/build', './build/'), true);
  assert.strictEqual(explain('*.log', '/a/b.log').path, 'a/b.log');
});
