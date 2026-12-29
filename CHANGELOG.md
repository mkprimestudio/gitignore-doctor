# Changelog

## v1.0.0 — 2026-12-29

- First release: paste a `.gitignore` and a path, see the rule that decides it.
- Every matching line is listed in order with its line number, and the winning rule is marked.
- Understands `!` re-includes, leading `/`, trailing `/`, `*`, `?`, `**`, and the "a pattern with a slash is anchored" rule.
- 10 tests on the matching engine, run with `node --test`.
