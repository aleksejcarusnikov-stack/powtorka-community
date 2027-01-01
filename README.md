# Powtórka · Community Edition

A bilingual Polish–Russian self-study web app for beginners (A1). Powtórka is Polish for “revision” or “review”. It helps learners form everyday sentences, practise grammar, and revisit words without signing up for a service.

![Home screen of Powtórka](media/home.jpg)

## What you can do

- Work through **21 thematic modules**, with 505 flashcards across the modules and 322 grammar exercises. The morning-to-evening practice includes questions, personal introductions, shopping, transport, agreement, verbs and cases.
- Explore the general collection of **614 vocabulary cards** and quiz yourself in either language; browse and flip individual cards without changing study progress.
- Practise **10 words each day**, then take a Russian-to-Polish multiple-choice quiz.
- Study grammar independently, including verb paradigms and cases; repeat difficult items using a local study queue.
- Read 7 short beginner stories with inline translations and spoken questions. Pronunciation uses locally installed Polish voices when your browser supports them.
- Look up words in the built-in study vocabulary, add your own cards manually, and export or import study progress.
- Download a local offline copy for use without a connection.

![Course overview](media/course.jpg)

## Run locally

The app is plain HTML, CSS and JavaScript. No build process, API key, account or server-side database is needed. With Python 3 installed, run from the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open <http://localhost:8000/>. On a static host, serve the contents of `docs/` (GitHub Pages can serve that folder). HTTPS or localhost is needed for offline caching. A local Polish speech synthesis voice may need to be installed on your device.

## Data, privacy and limitations

This community edition is a separate, local-first edition of Powtórka. It uses the app's general study vocabulary and a standalone thematic syllabus, not a reconstruction of a commercial textbook. It excludes the separate textbook-specific materials, external dictionary dataset and personal reader integration. No accounts, tracking, external translation requests or student data are included. Study records and custom cards remain in your browser's local storage; backup files are generated on your device. Do not post personal backup files in public issues. The optional speech feature selects only locally available Polish voices. The vocabulary and grammar are an introductory learning aid, not a certification course. Please report language errors or confusing distractors.

## Project layout and tests

- `docs/`: application, styling and learning content; service worker for optional offline use.
- `media/`: screenshots from the Community Edition used for documentation.
- `tests/smoke.cjs`: dependency-free checks for scripts, asset references, lesson structure, daily selection, vocabulary addition and backups.

Run checks using Node.js 20 or newer:

```sh
node tests/smoke.cjs
```

## Contributing

We welcome reproducible bug reports, Polish-language corrections, accessibility improvements and new independent beginner exercises. Please read [CONTRIBUTING.md](CONTRIBUTING.md). The initial maintainer roadmap is in [ROADMAP.md](ROADMAP.md).

[MIT License](LICENSE).
