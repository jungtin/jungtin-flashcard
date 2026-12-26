# Jungtin Flashcard

A mini project to practise what I learned in a Udemy course.

## About

> The idea comes from the "memory" app: a web app for memorising things with flashcards.
> I was learning Japanese at the time and really needed an app like that,
> so I built one along the way.

## Features

- Manage courses (add, edit, delete). A course has many chapters.
- Each new course gets a cover picture from GIPHY, based on its name.
- Manage chapters (add, edit, delete, reorder). A chapter has many questions or keywords.
- Manage questions and keywords (add, edit, delete), each with up to five accepted answers.
- Practise them as flashcards.
- Everyone can view and practise. Only the owner, signed in with Google, can edit.
- Add many questions at once by pasting from a Google Spreadsheet.

Deployed at [Jungtin Flashcard](https://jungtin-flash-card.web.app/).

## Development

Requires Node 24.

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase values
npm run dev     # local server, connected to the real database
npm run type-check
npm test
npm run lint
npm run build
```

See [docs/guidelines.md](docs/guidelines.md) for conventions and [docs/migration.md](docs/migration.md) for the architecture.

## Screenshots

Courses

<p align="center">
  <img src="https://github.com/jungtin/jungtin-flashcard/blob/master/readme/1.jpeg">
</p>

Chapters

<p align="center">
  <img src="https://github.com/jungtin/jungtin-flashcard/blob/master/readme/2.jpeg">
</p>

Questions

<p align="center">
  <img src="https://github.com/jungtin/jungtin-flashcard/blob/master/readme/3.jpeg">
</p>
