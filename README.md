# gitignore-doctor

**"Why is this file ignored?" — answered in one line, with the rule that did it.**

Paste a `.gitignore` and a path. You get the verdict, every rule that matched in order, and the one line that won. Nothing leaves the page: it is one HTML file and one JavaScript file.

```
Ignored: ignored by line 3 (*.log).
  1  *.log              line 3
  2  !keep.log          line 4  (re-include)
```

Live: **https://mkprimestudio.github.io/gitignore-doctor/**

## Why this exists

`git check-ignore -v` answers this in a terminal, and it is good — if you are in the repository, on the right machine, with the right git version, and you already know the flag exists. The situations where people actually get stuck are the other ones:

- a teammate's file is ignored and yours is not, and nobody can see why;
- three `.gitignore` files (root, `docs/`, `~/.config/git/ignore`) and a negation rule that silently does not work;
- a pattern with a slash that looked like it matched everywhere but only matches at the root;
- a folder that stays ignored because `!` cannot re-include anything inside an excluded folder.

This tool shows the whole chain, not just the winner, so the surprise is visible.

## Use it

Open the page, paste your `.gitignore`, type a path. Or run it locally: open `index.html` in a browser. There is no build step, no dependency, no network call.

The matching engine is also a module:

```js
const { explain } = require('./logic.js');
explain('dist/\n!dist/keep.txt\n', 'dist/keep.txt');
```

## The rules it follows

| Rule | Behaviour |
| --- | --- |
| last match wins | a later line overrides an earlier one |
| `!pattern` | re-includes, but only if no parent folder is excluded |
| `/pattern` | anchored to the repository root |
| `pattern/` | a folder and everything inside it |
| `a/b` | anchored, because the pattern contains a slash |
| `*`, `?`, `[abc]` | match inside one path segment |
| `**` | matches across folders, `docs/**/*.md` includes `docs/a/b/c.md` |

## Limitations, honestly

- It explains the file you paste. It does not read `.git/info/exclude` or your global gitignore unless you paste them in too.
- Re-including a file inside an excluded folder (`dist/` then `!dist/keep.txt`) still shows as ignored, which is what git does — but the tool does not walk parent folders to prove it, it decides on the path itself.
- Case sensitivity follows the regex it builds (case sensitive), like git on Linux.

## Tests

```bash
npm test
```

Ten tests on the engine: plain names at any depth, leading and trailing slashes, later-rule-wins, the winning line number, `**` across folders, slash-anchored patterns, comments and CRLF, empty input, and path normalisation.

## License

MIT, see [`LICENSE`](LICENSE). Built by [Mohamed Kamal](https://github.com/mkprimestudio).

---

<div dir="rtl">

## بالعربي

**"ليه الملف ده متجاهَل؟"** — الصفحة دي بتجاوبك في سطر، وبتوريك القاعدة اللي عملت كده.

الصق ملف `.gitignore` واكتب المسار، وهي تطلعلك الحكم + كل الأسطر اللي اتطابقت بالترتيب + السطر الكاسب. كل حاجة بتحصل في المتصفح، مفيش أي حاجة بتترفع لأي سيرفر.

- بتفهم `!` لإعادة التضمين، و`/` في الأول (ترسي على جذر الريبو)، و`/` في الآخر (فولدر وكل اللي جواه)، و`*` و`?` و`**`.
- آخر قاعدة بتكسب، زي git بالظبط.
- الصفحة ملف HTML واحد + ملف JS واحد، مفيش بناء ولا مكتبات.

**اللينك:** https://mkprimestudio.github.io/gitignore-doctor/

</div>
