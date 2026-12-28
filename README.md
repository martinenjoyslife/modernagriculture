# Modern Agriculture

Public editorial site for modernagriculture.com. One balanced regenerative diet for Europe and the USA. Europe can be read as EU-27 or as EU-27 plus Ukraine. The maps follow climate, soil and farming country. The United Kingdom, Switzerland and Norway stay outside the active scope. Verified CSV files are in `public/data`.

```bash
npm install
npm run dev
```

The dev server listens on http://127.0.0.1:4173.

The live site is modernagriculture.com. Pushes to `main` build with Vite and publish `dist` to the `gh-pages` branch. Reader notes can be posted as GitHub issues labeled `reader-feedback`, or sent by email. Email notes that should appear on the page go in `public/data/feedback.json`.
