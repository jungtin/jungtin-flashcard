# Authentication

Everyone can read. Only the owner can create, update or delete.

- The owner signs in with Google through Firebase Authentication.
- `firestore.rules` holds the owner's UID and is the only real protection. Anything in the
  browser is only for convenience.
- `VITE_OWNER_UID` tells the app who the owner is, so it can hide the edit buttons and tabs from
  everyone else. Use `useAuthStore().isOwner` for every new control that writes.
- Any Google account can sign in, but without the owner's UID it stays read-only.

## Set up a Firebase project

Repeat for each project. A Google account has a different UID in each one.

1. Firebase console > Authentication > Sign-in method: enable Google.
2. Authentication > Settings > Authorized domains: add every domain that serves the app,
   including `localhost` for development.
3. Sign in once in the app, then copy the UID from Authentication > Users into `firestore.rules`
   and into `VITE_OWNER_UID`: `.env.local` for development, `.env.production.local` for production.

## Deploy the rules

Deploying replaces all Firestore rules of that project. First compare them with the current
rules in the console (Firestore Database > Rules), and release the app with sign-in before
the rules, otherwise the owner can't write either.

```bash
npx firebase-tools deploy --config firebase.firestore.json --only firestore:rules --project <project-id>
```

The rules have their own config file so that a plain `firebase deploy` never replaces them.
