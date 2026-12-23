# The website

Plain HTML, CSS and JavaScript. No packages to install.

```
node site/build.mjs
npx serve site/dist
```

- `pages/` has the text of each page. `examples/report.md` becomes the example page.
- `public/cvss.js` is the score. A test compares it with the code in the skill.
- `build.mjs` also makes the zip of the skill for the Claude app.

Vercel builds every push. A pull request gets its own preview link, and `main` goes live.
