# Modern Agriculture

Public editorial site for modernagriculture.com. One balanced regenerative diet for Europe and the USA. The header switches between Europe and the US, and between English, German, Italian, Spanish and French. Use `?lang=de` (or `it`, `es`, `fr`, `en`); the choice is also stored in the browser. The Europe map covers the United Kingdom, Switzerland, Norway and Ukraine as well as EU-27. Policy and budget figures stay targeted at the EU-27 model, with verified Ukraine accession numbers in the Europe tables. The maps follow climate, soil and farming country. Verified CSV files are in `public/data`.

```bash
npm install
npm run dev
```

The dev server listens on http://127.0.0.1:4173.

The live site is modernagriculture.com. Pushes to `main` build with Vite and publish `dist` to the `gh-pages` branch. Reader notes can be posted as GitHub issues labeled `reader-feedback`, or sent by email. Email notes that should appear on the page go in `public/data/feedback.json`.
