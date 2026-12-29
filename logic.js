/* gitignore-doctor: explain which .gitignore rule decides a path. Runs in the browser and in Node. */
(function (root) {
  'use strict';

  function globToRegex(pattern, dirOnly, anchored, hasSlash) {
    let out = '';
    let i = 0;
    while (i < pattern.length) {
      const ch = pattern[i];
      if (ch === '*') {
        if (pattern[i + 1] === '*') {
          // ** or **/
          if (pattern[i + 2] === '/') { out += '(?:.*/)?'; i += 3; continue; }
          out += '.*'; i += 2; continue;
        }
        out += '[^/]*'; i += 1; continue;
      }
      if (ch === '?') { out += '[^/]'; i += 1; continue; }
      if (ch === '[') {
        const end = pattern.indexOf(']', i);
        if (end === -1) { out += '\\['; i += 1; continue; }
        out += pattern.slice(i, end + 1); i = end + 1; continue;
      }
      out += ch.replace(/[.+^${}()|\\]/g, '\\$&');
      i += 1;
    }
    let body = out;
    if (dirOnly) body += '(?:/.*)?';
    else if (!hasSlash) body += '(?:/.*)?';
    const prefix = anchored ? '^' : '^(?:.*/)?';
    return new RegExp(prefix + body + '$');
  }

  function parseLine(raw, index) {
    const text = raw.replace(/\s+$/, '');
    if (!text || text.trimStart().startsWith('#')) return null;
    let pattern = text.trim();
    const negated = pattern.startsWith('!');
    if (negated) pattern = pattern.slice(1);
    if (!pattern) return null;
    const dirOnly = pattern.endsWith('/');
    if (dirOnly) pattern = pattern.slice(0, -1);
    const leadingSlash = pattern.startsWith('/');
    if (leadingSlash) pattern = pattern.slice(1);
    const hasSlash = pattern.includes('/');
    // A pattern with a slash inside it is anchored to the file's folder, like git does.
    const anchored = leadingSlash || hasSlash;
    return {
      line: index + 1,
      rule: text.trim(),
      negated,
      dirOnly,
      regex: globToRegex(pattern, dirOnly, anchored, hasSlash)
    };
  }

  function parse(text) {
    return text.split(/\r?\n/).map(parseLine).filter(Boolean);
  }

  function normalisePath(path) {
    return String(path || '').trim().replace(/^\.\//, '').replace(/^\/+/, '').replace(/\/+$/, '');
  }

  function explain(gitignore, path) {
    const target = normalisePath(path);
    const rules = parse(gitignore || '');
    if (!target) return { path: '', ignored: false, matches: [], decision: null, empty: true };
    const matches = [];
    for (const rule of rules) {
      if (rule.regex.test(target)) matches.push(rule);
    }
    let decision = null;
    for (const rule of matches) decision = rule; // last matching rule wins
    const ignored = decision ? !decision.negated : false;
    return { path: target, ignored, matches, decision, empty: false };
  }

  function sentence(result) {
    if (result.empty) return 'Type a path to check.';
    if (!result.decision) return 'Not ignored: no rule in this file matches ' + result.path + '.';
    const verb = result.decision.negated ? 're-included' : 'ignored';
    return (result.ignored ? 'Ignored' : 'Not ignored') + ': ' + verb + ' by line ' + result.decision.line + ' (' + result.decision.rule + ').';
  }

  const api = { parse, explain, sentence, normalisePath, globToRegex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GitignoreDoctor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
