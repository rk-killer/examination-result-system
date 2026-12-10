# ResultDesk — Examination Result Processing System

A static, browser-based academic mini project that accepts student marks, calculates totals and percentages, assigns grades, and identifies the class topper.

## Run locally
1. Extract the ZIP and keep `index.html`, `style.css` and `app.js` in the same folder.
2. Open `index.html` in a modern browser. Alternatively, run `python -m http.server 8000` in the project directory and open `http://localhost:8000`.
3. Click **Load sample data** to populate five fictional student records, or enter your own sample marks.

## Features
- Add, edit, delete and search student results; prevent duplicate roll numbers.
- Calculate total (out of 500), percentage, grade, pass/fail and class ranking.
- Dashboard for class average, pass rate, and topper; ties share rank.
- Browser localStorage for persistence; CSV export for the entire class.
- Responsive HTML/CSS interface, vanilla JavaScript, no dependencies or API keys.

## Prototype rules
Five subjects, 100 marks each; integer marks only. Pass requires 40 in every subject. For passing students, A+ >= 90%, A >= 80%, B >= 70%, C >= 60%, D >= 50%, E >= 40%. Any failed subject gives F. Only passing students receive ranks; equal totals share competition ranks (1, 1, 3). These are demonstration rules, not an official university grading scheme.

## Source files
- `index.html` — UI and form structure
- `style.css` — responsive design
- `app.js` — validation, calculations, ranks, storage and interactions
- `test.js` — Node.js logic tests, run with `node test.js` (no installation needed)
- `screenshots/` — actual browser captures of the prototype

## Publish on GitHub Pages
1. Sign in at https://github.com and create a public repository named `examination-result-system`.
2. Choose Add file > Upload files. Upload the extracted files and screenshots folder (not the ZIP itself). Keep `index.html` at the repository root. Commit changes.
3. Open Settings > Pages. Select Deploy from a branch, `main`, `/ (root)`, and Save.
4. After deployment, use the URL shown in Pages. Typical URL: `https://YOUR-USERNAME.github.io/examination-result-system/`.
5. Share the repository link `https://github.com/YOUR-USERNAME/examination-result-system` with your teacher along with the live link if requested.

## Limitations and privacy
This is a single-browser prototype, not a shared production system. Storage may be unavailable in private browsing or after clearing site data; no login, server database or official grading integration is provided. Use fictional data in a public demonstration; do not commit real student records. CSV export is a snapshot, not a restore feature.
