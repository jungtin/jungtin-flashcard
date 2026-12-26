# Roadmap

The next features, split into six pull requests. Each one is built in its own session, so this file
holds everything a new session needs to know. Read [guidelines.md](guidelines.md) first.

## Status

| PR | Scope                                       | Depends on | Wave | Status  |
| -- | ------------------------------------------- | ---------- | ---- | ------- |
| 1  | [Chapter list](#pr-1-chapter-list)           | -          | 1    | Done    |
| 2  | [Practice core](#pr-2-practice-core)         | 1, 3       | 2    | Done    |
| 3  | [Word form](#pr-3-word-form)                 | -          | 1    | Done    |
| 4  | [Practice records](#pr-4-practice-records)   | 2, 3       | 3    | Done    |
| 5  | [Incorrect words](#pr-5-incorrect-words)     | 4          | 4    | Done    |
| 6  | [Correct streak](#pr-6-correct-streak)       | 2          | 3    | Done    |

PRs in the same wave can run in parallel. Start a wave only after the previous one is merged.
The numbers are not ticket numbers: ask the owner for the `FLASH-xx` of each pull request.

## How to work on a PR

1. Start from the latest `master`, in a separate worktree when another PR is in progress.
2. Show the owner a plan before writing code. PR 1 may skip this.
3. Stay inside the PR's scope. Report anything else you find instead of fixing it.
4. Run the four checks in [guidelines.md](guidelines.md) and try the change in the running app.
5. Review the diff before opening the pull request, and set the PR's status here to `Done` in it.

Environment:

- `.env.local` is not in Git, so a new worktree may not have it. The app can't reach Firebase without it.
- `npm run dev` connects to the real database. Do not create test data there without the owner's
  approval. Setting up the Firebase Emulator before wave 1 is proposed but not decided.

## Decisions

Chosen by the owner:

- **Incorrect words** use halved history and an 80% threshold, see [PR 5](#pr-5-incorrect-words).
- **When the countdown ends**, the text typed so far is graded. The answer then shows for about 2 seconds
  and the next word appears by itself.
- **Word form** means part of speech, plus phrases. See [PR 3](#pr-3-word-form) for the list.
- **The last played chapter** is kept in `localStorage`. It is not synchronised between devices.
- **Practice results are calculated in the browser** and saved once, at the end. The owner accepts that
  users can tamper with them. The UI must say that they are for reference only.

Defaults, which the owner may still change:

- `Esc` before answering counts as incorrect. Otherwise it would be a way around the countdown.
- Every signed-in Google user gets records and incorrect words. Visitors can practise, but nothing is saved.
- An unfinished practice is not saved.

## Data model

Merging this file approves these additions. Any other change still needs approval.

```ts
/* courses/{courseId}/chapters/{chapterId}/questions/{questionId}: one new field */
wordForm?: WordForm /* older documents don't have it */

/* users/{uid}/practiceRecords/{recordId} */
interface PracticeRecord {
  id: string
  courseId: string
  chapterId: string | null /* null when practising incorrect words */
  startedAt: Timestamp
  finishedAt: Timestamp
  durationMs: number
  settings: PracticeSettings
  words: PracticeWord[]
}

interface PracticeSettings {
  matchCount: number
  secondsPerWord: number
  reversed: boolean
}

interface PracticeWord {
  questionId: string
  chapterId: string
  /* Copied, so that history survives when a question is edited or deleted */
  original: string
  wordForm?: WordForm
  seen: number /* times graded, including timeouts and skips */
  correct: number
  wrongAnswers: string[] /* as typed; '' for an empty timeout or a skip */
}

/* users/{uid}/incorrectWords/{courseId}: one document per course */
interface IncorrectWords {
  /* key: questionId */
  words: Record<string, { chapterId: string; seen: number; correct: number }>
}
```

The number of incorrect answers is always `seen - correct`, so it is not stored. Firestore rejects
`undefined`: leave out `wordForm` when a question has none.

PR 2 produces the practice result in memory. PR 4 saves it and PR 5 derives the incorrect words from it.

## PR 1: Chapter list

- Opening a course without a chapter in the address goes to the last played chapter of that course.
  "Played" means that a practice was started. If there is none, or it was deleted, keep the current
  "pick a chapter" screen.
- The list scrolls on its own and keeps the order set by the owner.
- A search box filters chapters by title, ignoring letter case and accents. Hide the move buttons while
  filtering, because the neighbours on screen are not the real ones.
- The selected chapter has a `primary` background and white text. Its icon buttons must stay readable.
- Hovering a chapter gives it a light shadow, as if it were lifted.
- The Practice tab uses the `primary` colour so that it stands out, selected or not.

Already done: a chapter opens on the list view, and chapters follow the owner's order.

Put `normalizeText` in the new file `src/utils/text.ts`, with tests. PR 2 uses it too:

- Trim and lowercase the text, remove accents from Latin letters and turn `đ` into `d`.
- Do not remove every combining mark. That would turn the Japanese `が` into `か`. Remove only marks
  that follow a Latin letter, then normalise back to NFC.

Until PR 2 adds the settings dialog, a practice starts when the Practice tab opens.

Files: `CmpChapterList.vue`, `UIChapterItem.vue`, `ViewCourseDetail.vue`, `ViewQuestion.vue`, `src/utils/text.ts`,
locales.

## PR 2: Practice core

Settings dialog, shown before every practice:

- Correct answers needed per word. Default 3; the app uses 5 today.
- Seconds per word. Default 10.
- Direction, replacing the current switch. It can't change during a practice.

Timers:

- A total timer counts up from 00:00 until every word is complete.
- Each word has a countdown. It stops while the answer is on screen.
- When it ends, follow the rule in [Decisions](#decisions). After an answer given with `Enter`, the user
  still continues with `Enter`.
- `v-model` does not update while an input method is composing, which includes many Vietnamese and
  Japanese keyboards. Read the input element's own value when the countdown ends.

Grading:

- Compare with `normalizeText`. As a result `bán` is accepted for `bạn`, so always show the correct
  answer with its accents.

Session:

- Copy the questions when the practice starts. Today any change in the database draws a new card in the
  middle of a practice.
- Collect a `PracticeWord` for each question, and expose the finished result to the component.
- Keep the counting in plain functions in `src/utils/`, with tests. Test the timers with fake timers.
- Clear all timers in `onBeforeUnmount`.

Files: `use-practice.ts`, `CmpQuestionPractice.vue`, a new settings dialog, `src/utils/`, `types.ts`, locales.

## PR 3: Word form

Values of `WordForm`: `noun`, `verb`, `adjective`, `adverb`, `pronoun`, `preposition`, `conjunction`,
`interjection`, `phrasal-verb`, `phrase` (shown as "Idiom / phrase"). Labels come from the locale files.

- A single-selection dropdown, required when creating a question.
- Older questions have no word form. Show nothing for them, and let the owner fill it in on the edit tab.
  Editing their other fields must keep working.
- Bulk add: choose it after the preview. It starts blank and every row requires one. The pasted format
  does not change. Add an "apply to all" control so long lists don't need a choice per row.
- Show the word form beside the original word everywhere: list, edit and the practice word list. On the
  practice card, show it whenever the original word is visible.

Files: `types.ts`, `src/utils/questions.ts` with tests, `components/question/`, the `select` component from
shadcn-vue, locales. Change `CmpQuestionPractice.vue` as little as possible, because PR 2 rewrites it.

## PR 4: Practice records

- Save one `PracticeRecord` when a signed-in user finishes a practice. If saving fails, tell the user and
  let them try again without losing the result.
- A result screen shows the total time, the words repeated most (`seen`), the words missed most, and the
  wrong answers given.
- A history page lists past practices with their start and end times, and opens the same details.
- Both show a note that the numbers are calculated in the browser and are for reference only.
- Visitors see the result screen with a hint to sign in.

Before release, the owner adds this to the rules in the Firebase console, inside
`match /databases/{database}/documents`:

```
match /users/{uid}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

Update [authentication.md](authentication.md), which says that only the owner can write.

Files: `practice-repository.ts`, a store, new components, `router.ts`, locales, `docs/authentication.md`.

## PR 5: Incorrect words

When a practice is saved, update each practised word:

```
seen     = old.seen * 0.5 + session.seen          (old values are 0 for a word not on the list)
correct  = old.correct * 0.5 + session.correct
accuracy = correct / seen

accuracy < 80%   add the word to the list, or keep it
accuracy >= 80%  remove it, or do not add it
```

Example: a word on the list with 8 seen and 3 correct (38%), then practised without a mistake, 3 of 3.
After one practice it is at 64%, after two at 81%, and it leaves the list.

- Read the list and write it together with the record in one `runTransaction`, so they can't disagree.
- Put the calculation in `src/utils/`, with tests that include the example above.
- A "Practice incorrect words" button on the course page, across all chapters. Disable it when the list is
  empty, and hide it from visitors.
- It uses the same settings, game, record (`chapterId: null`) and list update as any practice.
- Load the questions through their stored `chapterId`. Drop words whose question no longer exists.

Files: `practice-repository.ts`, its store, `src/utils/`, `ViewCourseDetail.vue` or `CmpChapterList.vue`,
`router.ts`, locales.

## PR 6: Correct streak

- Count consecutive correct answers. An incorrect answer, a timeout or a skip resets the count to 0.
- Show the number from the first correct answer. It bounces and grows with every correct answer, up to its
  largest size at 50.
- Every correct answer given with `Enter` sets off an effect below the input: emoji such as 🎉 🎁 🔥 below a
  streak of 10, and from 10 on a medal in the style of the kill effects in the game CrossFire.
- From 5 on, a flame burns at the text cursor in the answer input and flares up with the effect.
- With `prefers-reduced-motion`, show only the number, without bouncing or flames.
- Effects must never cover the word, block typing or delay the next card.

Files: `use-practice.ts`, `CmpQuestionPractice.vue`, new effect components, `src/style.css`. PR 4 may touch the
first two at the same time, so keep changes there small.
