# Migration notes (study guide)

The original code is still on `master`. Compare any file with `git show master:<path>`.

## Run it

Needs Node 24 (`nvm use`), because Firebase 13 asks for it.

```bash
npm install
npm run dev     # local server
npm run type-check
npm test        # unit tests
npm run lint
npm run build   # output in dist/
```

## What replaced what

| Before | After |
|---|---|
| Vue CLI, webpack, Babel | Vite |
| JavaScript | TypeScript (strict), shared types in `src/types.ts` |
| Options API and `setup()` | `<script setup>` |
| Module-level `ref`s in `composables/*-service.ts` | Pinia stores in `stores/` |
| `firebase.firestore()` (v8) | Modular functions such as `collection`, `onSnapshot` |
| Data fetched in router guards | Components subscribe with `watch`, unsubscribe in `onUnmounted` |
| jQuery for modals and toasts | `useBootstrapModal` composable, toasts rendered by Vue |

## How data flows

    component  ->  store (state + actions)  ->  repository (Firestore)
                         ^                             |
                         +------- onSnapshot ----------+

Components never import Firebase. Writes are not copied into the state by hand:
the snapshot listener delivers them.

Read in this order: `services/course-repository.ts`, `stores/courses.ts`,
`components/course/ViewCourse.vue`.

## Exercises

Try to answer each one before reading the code.

1. Open `master`'s `fetchCourses`. Why could courses appear twice? How does the new store prevent it?
2. In practice mode, why could the old `do ... while` freeze the tab? See `utils/questions.ts`.
3. Why does a chapter move use `writeBatch` instead of several `updateDoc` calls?
4. Why do the two modals pass `$stopPropagation` to `useVuelidate`? Remove it and try adding a chapter.
5. Why is `courses` a `shallowRef` and not a `ref`?
6. Your turn to build: deleting a course or chapter leaves its subcollections in Firestore. Fix it.

## Possible next steps

A UI redesign, lazy-loaded routes (the build warns about one large file),
and Firebase Authentication with security rules.
