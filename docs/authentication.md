# Authentication

Everyone can read the courses. Only the owner can create, update or delete them. A signed-in user
can also read and write their own data under `users/{uid}`, and nobody else's.

- The owner signs in with Google through Firebase Authentication.
- The Firestore security rules hold the owner's UID and are the only real protection. Anything in
  the browser is only for convenience.
- The rules are managed in the Firebase console (Firestore Database > Rules), not in this repository.
- `VITE_OWNER_UID` tells the app who the owner is, so it can hide the edit buttons and tabs from
  everyone else. Use `useAuthStore().isOwner` for every new control that writes.
- Any Google account can sign in. Without the owner's UID it can't change courses, but it keeps its
  own practice records, incorrect words and favorite words. Visitors can practise, and nothing is saved.
- Practice records are calculated in the browser, so a user can tamper with their own. The UI says
  they are for reference only.

## Set up a Firebase project

Repeat for each project. A Google account has a different UID in each one.

1. Firebase console > Authentication > Sign-in method: enable Google.
2. Authentication > Settings > Authorized domains: add every domain that serves the app,
   including `localhost` for development.
3. Sign in once in the app, then copy the UID from Authentication > Users into
   `VITE_OWNER_UID`: `.env.local` for development, `.env.production.local` for production.
4. In Firestore Database > Rules, allow everyone to read `courses` and everything nested in it, and
   only that UID to write. Release the app with sign-in first, otherwise the owner can't write either.
5. Add the rule for each user's own data, inside `match /databases/{database}/documents`.
   Without it, practice results can't be saved:

   ```
   match /users/{uid}/{document=**} {
     allow read, write: if request.auth != null && request.auth.uid == uid;
   }
   ```
