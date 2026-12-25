# Project guidelines

Every agent must follow this file when generating or modifying code or documentation.

## Language and documentation

- English is the primary language for all documentation in this repository.
- Documentation read by agents lives in `docs/`. `AGENTS.md` and `CLAUDE.md` in the root
  only point there, because agents look for them in the root. Do not add content to them.
- [migration.md](migration.md) explains the current architecture and how it replaced the old one.

## Naming

| Kind | Style | Example |
|---|---|---|
| Component files `.vue` | PascalCase | `ViewCourse.vue` |
| JavaScript files | kebab-case | `course-repository.js`, `use-practice.js` |
| Documents in `docs/` | kebab-case | `guidelines.md` |
| Folders | kebab-case, lowercase | `components/course/` |
| Variables, functions | camelCase | `useBootstrapModal` |
| Composables, stores | prefixed with `use` | `usePractice`, `useCourseStore` |

- Never use camelCase in a file name.
- Rename tracked files with `git mv`. macOS ignores letter case by default, so a case-only
  rename done any other way may not be recorded by Git.

## Stack

- JavaScript (no TypeScript yet), Vue 3, Vite, Vue Router, Pinia, Firebase (modular API), Bootstrap 5.
- No jQuery.

## Structure

| Folder | Contents |
|---|---|
| `src/components/` | Components, grouped by feature |
| `src/stores/` | Shared state and actions (Pinia) |
| `src/services/` | The only place allowed to call Firebase |
| `src/composables/` | Reusable Vue logic |
| `src/utils/` | Plain JavaScript, no Vue or Firebase imports |

## Code

- Components use `<script setup>` (Composition API), not the Options API.
- Data flow: component → store → repository. Components never import Firebase or a repository.
- Child components receive data through props and report back with emits.
- Every `onSnapshot` listener must be unsubscribed when no longer needed.
- Do not copy write results into state by hand. The listener updates it.
- Use `writeBatch` for writes that depend on each other, such as chapter order.
- Run writes through `useToastStore().run` so the user learns whether they succeeded.
- Forms inside modals use `useVuelidate` with `$stopPropagation: true`, otherwise the parent
  form validates the modal too.
- Import with the `@/` alias.

## Data

- Firestore path: `courses/{courseId}/chapters/{chapterId}/questions/{questionId}`.
- Chapters form a doubly linked list (`prevRefId`, `nextRefId`).
- Do not change the data structure without approval. `npm run dev` connects to the real database.

## Before reporting a task as done

```bash
npm run lint
npm test
npm run build
```

New logic in `src/utils/` needs tests.
