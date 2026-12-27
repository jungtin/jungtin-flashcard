# Roadmap

The next features, split into fourteen pull requests. Each one is built in its own session, so this file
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
| 7  | [Phrase](#pr-7-phrase)                       | -          | 5    | Done    |
| 8  | [Favorite words](#pr-8-favorite-words)       | 7          | 6    | Done    |
| 9  | [Practice favorites](#pr-9-practice-favorites) | 8        | 7    | Done    |
| 10 | [Favorites while practising](#pr-10-favorites-while-practising) | 9 | 8 | Done    |
| 11 | [Practice count](#pr-11-practice-count)      | 4          | 8    | Done    |
| 12 | [Move a chapter](#pr-12-move-a-chapter)      | 8, 11      | 9    | Done    |
| 13 | [Stars on the result](#pr-13-stars-on-the-result) | 10  | 10   | Done    |
| 14 | [Course favorites](#pr-14-course-favorites)  | 9, 12      | 10   | Done    |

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
- **A phrase is never shown in the word list of a running practice**, because it usually contains the
  answer. It appears on the card once the word is graded.
- **Phrases are pasted in column G** of the bulk add, and can be edited in the preview.
- **A practice of favorites can mix words from several courses.** The user picks the words. It never means
  all of them by default.
- **A word can be starred on the practice card** once it is graded.
- **A chapter can be practised with its favorite words only**, through a checkbox before the practice.
- **A practised chapter looks different** and shows how often it was practised.
- **A chapter can be moved to another course.**

Defaults, which the owner may still change:

- `Esc` before answering counts as incorrect. Otherwise it would be a way around the countdown.
- Every signed-in Google user gets records and incorrect words. Visitors can practise, but nothing is saved.
- An unfinished practice is not saved.
- Practising favorites does not change the incorrect words, whose lists belong to one course each.
- After a timeout, a word with a phrase shows its answer for 4 seconds instead of 2, to leave time to read.
- Visitors see neither the stars nor the Favorites page.
- A star that was saved shows no toast, only a failure does. This is an exception to the rule in
  [guidelines.md](guidelines.md) about `useToastStore().run`.
- The star on the card shows after every outcome, not only after an incorrect answer. A completed word leaves
  the word list, so the card is the last place to star it.
- Practising only the favorites of a chapter counts as a practice of that chapter.
- When a chapter moves, its incorrect words move along for the owner only. The security rules don't let the
  owner write other users' data, so they lose those entries and build them up again by practising.

## Data model

Merging this file approves these additions. Any other change still needs approval.

```ts
/* courses/{courseId}/chapters/{chapterId}/questions/{questionId}: new fields */
wordForm?: WordForm /* older documents don't have it */
phrase?: string /* PR 7: an example sentence, left out when there is none */

/* users/{uid}/practiceRecords/{recordId} */
interface PracticeRecord {
  id: string
  courseId: string | null /* PR 9: null when practising favorites */
  chapterId: string | null /* null when practising incorrect words or favorites */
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

/* PR 8: users/{uid}/favoriteWords/{questionId}: one document per word */
interface FavoriteWord {
  /* A question can only be found through its course and chapter */
  courseId: string
  chapterId: string
  createdAt: Timestamp
}
```

The number of incorrect answers is always `seen - correct`, so it is not stored. Firestore rejects
`undefined`: leave out `wordForm` or `phrase` when a question has none.

PRs 10 to 14 do not change the data model.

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

## PR 7: Phrase

An optional example sentence for a question, at most one. The field is `phrase`, but the UI calls it
"Example" ("Câu ví dụ"), because `phrase` is already a word form ("Idiom / phrase").

- Enter it in the form for a new question, on the edit tab and in the bulk add. Clearing it on the edit tab
  removes the field.
- Bulk add: column A is the original, B to F the learning words, G the phrase. Empty columns in between
  must keep their place. Rows without a column G work as before. A sixth learning word used to be an
  error and is now read as the phrase, so the preview must show the phrase clearly. Report rows with
  anything after column G as an error. Update the hint and the example.
- Show it on the list tab, and on the practice card once the word is graded, whether correct, incorrect,
  skipped or timed out. Do not show it in the word list of a running practice.
- After a timeout, a word with a phrase stays for 4 seconds.

Files: `types.ts`, `src/utils/questions.ts` and `src/utils/practice.ts` with tests, `use-practice.ts` with
tests, `question-repository.ts`, `components/question/`, locales, and the question fields in `guidelines.md`.

## PR 8: Favorite words

- A star directly to the left of the word, filled when the word is a favorite. Clicking it adds or removes
  the word. It is in the word list of a running practice, the list tab of a chapter and the Favorites page.
- During a practice, clicking a star must not take the focus from the answer input.
- The star is a button with an `aria-label` and `aria-pressed`. Colour alone must not tell the two states
  apart: use a filled and an outlined icon.
- A "Favorites" link in the navbar, for signed-in users, opens a page with every favorite, the newest first.
  Each shows its word form, learning words, phrase, course and chapter.
- One listener on the user's favorites serves all the stars. Clear it when the user changes, so that
  nothing of one account stays on screen.
- Load the questions through their stored course and chapter. Remove favorites whose question, chapter or
  course no longer exists, but only when the server confirmed it. Deleting a chapter leaves its questions
  behind, so check the chapter too. `src/stores/incorrect-words.ts` does the same.
- The rule for `users/{uid}` in [authentication.md](authentication.md) already covers this data.

Files: `types.ts`, a new `favorite-repository.ts` and store, a star component, a new page, `CmpPractice.vue`,
`CmpQuestionListing.vue`, `AppNavbar.vue`, `router.ts`, locales, `docs/authentication.md`.

## PR 9: Practice favorites

- Each word on the Favorites page gets a checkbox. Nothing is selected at first. A course filter and a
  "Select all" for the words shown help with long lists. Changing the filter keeps the selection.
- "Practice (n)" counts every selected word, including those hidden by the filter. It is disabled at 0.
- The words can come from several courses. The settings, the game and the result screen are the same as in
  any practice. Removing a star during a practice does not remove the word from it.
- Save one record with `courseId: null` and `chapterId: null`, and leave the incorrect words alone.
  `saveRecord` must skip that list. Saving the same record twice must still have no effect.
- The history shows such a record as "Favorites". It must not look for a course or chapter name.

Files: `types.ts`, `practice-repository.ts`, `practice-records.ts`, `ViewHistory.vue`, the Favorites page, a
new practice component, `router.ts`, locales.

## PR 10: Favorites while practising

Star on the card:

- Show `CmpFavoriteStar` on the practice card once the word is graded, whether correct, incorrect, skipped or
  timed out. Never before: the card should not distract while the user answers.
- It belongs to `CmpPractice.vue`, so every kind of practice gets it. Visitors don't see it.
- The card is then green or red with white text. The star needs colours that are readable there, and the
  filled and outlined icons must still tell the two states apart.
- Clicking it must not take the focus from the answer input, change the timers or go to the next word.

Only favorite words:

- A checkbox "Only favorite words (n)" in the settings dialog, only when practising a chapter. `n` is the
  number of favorites in that chapter. Hide it from visitors, and disable it at 0 or until the favorites are
  loaded. It is off by default.
- When it is on, the practice contains only the starred words of the chapter. The words are picked when the
  practice starts: changing a star during it neither adds nor removes a word.
- "Practice again" opens the dialog with the same choice, unless no favorite is left.
- The choice is not part of `PracticeSettings` and is not saved. The record keeps its `courseId` and
  `chapterId`, and the incorrect words are updated as in any practice of a chapter.

`CmpPracticeSettings.vue` is shared with the other practices, which must not show the checkbox.

Files: `CmpPractice.vue`, `CmpPracticeSettings.vue`, `CmpQuestionPractice.vue`, `CmpFavoriteStar.vue`, a function
in `src/utils/` with tests, locales.

## PR 11: Practice count

- Count the user's own saved records of each chapter. Unfinished practices are not saved, so they don't
  count, and neither do practices of incorrect words or of the Favorites page, which have no chapter.
- Use `getCountFromServer` on `practiceRecords` where `chapterId` equals the chapter: one query per chapter
  when a course opens. Earlier practices count at once, without a new field. Do not filter by `courseId`,
  so that the count survives [PR 12](#pr-12-move-a-chapter).
- After a practice of the chapter is saved, read its count again. A count is not a listener, so nothing else
  updates it.
- Never practised: the item looks as it does today. Practised: a light `secondary` background, and a small
  icon with the number in the top right corner. The selected chapter keeps its `primary` background, and the
  number must be readable on it. A long title must not run under the number.
- Give the number a label for screen readers.
- Visitors see no counts. While counts load, or when they can't be read, show the default look and no error:
  "0" would be wrong. Clear them when the user or the course changes, and ignore answers that arrive late.

Files: `practice-repository.ts`, `practice-records.ts` or a new store, `CmpChapterList.vue`, `UIChapterItem.vue`,
`ViewCourseDetail.vue`, locales, `docs/design-system.md`.

## PR 12: Move a chapter

- A button beside edit and remove on each chapter, for the owner only. Its label is "Move to another course",
  because the arrows already move a chapter within its course.
- It opens a dialog to pick one of the other courses. The chapter goes to the end of that course. When the
  open chapter was moved, go to it in its new course.

Firestore can't move a document, so copy it. Keep the ids of the chapter and its questions, in this order:

1. Read the questions, and the chapters of both courses, from the server.
2. Copy the questions to the new course, at most 500 per batch. Nobody sees them yet, because their chapter
   doesn't exist there.
3. In one batch: create the chapter there, link it in, close the gap in the old course and delete the old
   chapter. Move the owner's incorrect words of this chapter to the list of the new course here too.
4. Delete the old questions. If this fails, they stay behind unseen, as they do when a chapter is removed.

If step 2 or 3 fails, the old chapter is untouched and the user can try again. The ids are the same, so
nothing is copied twice.

As built, every write of the move is a `runTransaction` that first checks where the chapter is, so that a
move started in another tab can't delete anything, and nothing stays queued while offline. Before
step 2, questions left at the destination by an earlier attempt or move are deleted, so that removed
words don't come back.

What refers to the old course:

- **Favorites:** `findFavorites` would take the words for removed and **delete the stars of every user**. When
  a chapter is missing from its stored course, look for its id in the other courses before giving up, then
  correct the `courseId` of the favorite. Remove a favorite only when no course has the chapter.
- **History:** find a missing chapter in the other courses in the same way, instead of showing it as deleted.
- **Last played chapter:** an entry in `localStorage` that no longer matches is already ignored.

Test the favorites lookup and the link changes in `src/utils/`, and the order of the writes with a fake
Firestore. Trying it for real changes the owner's data, so ask first.

Files: `chapter-repository.ts`, `question-repository.ts`, `practice-repository.ts`, `favorite-repository.ts`,
`chapters.ts`, `favorites.ts`, `practice-records.ts`, `src/utils/favorites.ts`, `src/utils/chapter-order.ts`,
`CmpChapterList.vue`, `UIChapterItem.vue`, a new dialog, `ViewHistory.vue`, locales.

## PR 13: Stars on the result

- The result screen shown after a practice has a star beside each word, so that a word can be added to or
  removed from the favorites there.
- The history has none.

## PR 14: Course favorites

- A "Practice favorites (n)" button on the course page, below "Practice incorrect words". Disable it at 0 and
  hide it from visitors.
- It opens a list of the course's favorite words, with the checkboxes, "Select all" and "Practice (n)" of the
  Favorites page. There is no course filter.
- Clicking anywhere on a word ticks or unticks it, on this list and on the Favorites page. The star only
  stars.
- A favorite belongs to the course when its `chapterId` is among the chapters of that course. Its stored
  `courseId` can be old after [PR 12](#pr-12-move-a-chapter).
- The record is saved like one from the Favorites page, with `courseId: null` and `chapterId: null`. The
  history shows "Favorites" and the incorrect words stay as they are. A record with a course and no chapter
  already means incorrect words, so naming the course would need a new field.

Files: `CmpChapterList.vue`, a new page, the list and its logic shared with the Favorites page, `router.ts`,
`src/utils/favorites.ts`, locales.

Added to the same pull request at the owner's request:

- A course card lifts on hover, like a chapter.
- A button on each course card picks another picture with GIPHY's random endpoint, about the course name
  if it has one, otherwise any. Only the owner sees it, because only the owner can write a course.
