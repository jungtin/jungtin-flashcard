# Project guidelines

Every agent must follow this file when generating or modifying code or documentation.

## Language and documentation

- English is the primary language for all documentation in this repository.
- Documentation read by agents lives in `docs/`. `AGENTS.md` and `CLAUDE.md` in the root
  only point there, because agents look for them in the root. Do not add content to them.
- [migration.md](migration.md) explains the current architecture and how it replaced the old one.
- [design-system.md](design-system.md) covers colours, buttons and fonts. Read it before changing the UI.
- [authentication.md](authentication.md) explains who can write and where the security rules live.
- [roadmap.md](roadmap.md) lists the planned features and the decisions behind them. Read it before
  building one.

## Naming

| Kind                   | Style                 | Example                                   |
| ---------------------- | --------------------- | ----------------------------------------- |
| Component files `.vue` | PascalCase            | `ViewCourse.vue`                          |
| TypeScript files       | kebab-case            | `course-repository.ts`, `use-practice.ts` |
| Documents in `docs/`   | kebab-case            | `guidelines.md`                           |
| Folders                | kebab-case, lowercase | `components/course/`                      |
| Variables, functions   | camelCase             | `accentFor`                       |
| Composables, stores    | prefixed with `use`   | `usePractice`, `useCourseStore`           |

- Never use camelCase in a file name.
- Rename tracked files with `git mv`. macOS ignores letter case by default, so a case-only
  rename done any other way may not be recorded by Git.

## Stack

- TypeScript 6 in strict mode, Vue 3, Vite, Vue Router, Pinia, Firebase (modular API),
  Tailwind CSS 4, shadcn-vue, vue-i18n.
- No jQuery or Bootstrap.

## Structure

| Folder             | Contents                                     |
| ------------------ | -------------------------------------------- |
| `src/components/`  | Components, grouped by feature               |
| `src/stores/`      | Shared state and actions (Pinia)             |
| `src/services/`    | The only place allowed to call Firebase or other APIs |
| `src/composables/` | Reusable Vue logic                           |
| `src/locales/`     | UI texts, one file per language              |
| `src/utils/`       | Plain JavaScript, no Vue or Firebase imports |

## Code

- Components use `<script setup>` (Composition API), not the Options API.
- Data flow: component → store → repository. Components never import Firebase or a repository.
- Child components receive data through props and report back with emits.
- Every `onSnapshot` listener must be unsubscribed when no longer needed.
- Do not copy write results into state by hand. The listener updates it.
- Use `writeBatch` for writes that depend on each other, such as chapter order.
- Run writes through `useToastStore().run` so the user learns whether they succeeded.
  Exception: starring a word shows no toast on success, only on failure, because the star already
  shows the result. Pass `{ quiet: true }` for such writes.
- Unsubscribe in `onBeforeUnmount`, not `onUnmounted`, which runs after the next component has
  already subscribed.
- Forms inside modals use `useVuelidate` with `$stopPropagation: true`, otherwise the parent
  form validates the modal too.
- Import with the `@/` alias.

## Languages

- The UI is in English and Vietnamese. Never write visible text in a component: use `t('...')`.
- Add each text to both `src/locales/en.ts` and `src/locales/vi.ts`. A missing key is a type error.

## TypeScript

- All code is TypeScript. Components use `<script setup lang="ts">`. Do not add `.js` files.
- Shared data shapes live in `src/types.ts`. Import them with `import type`.
- Declare props and emits with types: `defineProps<...>()`, `defineEmits<...>()`.
- No `any` and no `@ts-ignore`.
- Type assertions on Firestore data belong only in `src/services/`.
- Stay on TypeScript 6.0 until `typescript-eslint` supports 7.

## Configuration and secrets

- Never write keys or project identifiers in code. Read them from `import.meta.env.VITE_*`.
- Real values go in `.env.local`, which Git ignores. Add each new variable, without a value,
  to `.env.example` and type it in `env.d.ts`.
- Every `VITE_*` value ends up in the public JavaScript bundle. Never put a real secret,
  such as a service account key, in one. Data is protected by Firebase security rules.

## Data

- Firestore path: `courses/{courseId}/chapters/{chapterId}/questions/{questionId}`.
- A question has `original`, `learning` and `alternatives` (other accepted words). Older
  documents have no `alternatives`, so read the words with `targetsOf` from `src/utils/questions.ts`.
- `wordForm` is required for new questions, but older documents have none. Firestore rejects
  `undefined`, so leave the field out. `toQuestion` does this.
- `phrase` is an optional example sentence, which the UI calls "Example". Leave it out when there is
  none, and remove the field when it is cleared.
- `courses/{courseId}.gifId` is optional and holds a GIPHY id. Never store GIPHY URLs or pictures:
  their terms forbid it.
- Favorite words are in `users/{uid}/favoriteWords/{questionId}`, one document per word, with
  `courseId`, `chapterId` and `createdAt`. Removing a course or a chapter leaves what is inside
  behind, so check that all of course, chapter and question still exist.
- Chapters form a doubly linked list (`prevRefId`, `nextRefId`).
- Do not change the data structure without approval. `npm run dev` connects to the real database.

## Before reporting a task as done

```bash
npm run type-check
npm run lint
npm test
npm run build
```

New logic in `src/utils/` needs tests.
