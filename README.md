# Doozy Tasks

A two-person, offline-first task manager built with React, TypeScript, Vite, Tailwind CSS, Firebase Authentication, and Cloud Firestore. The static frontend deploys to GitHub Pages and installs as a PWA.

## MVP features

- Email/password and GitHub authentication with verified emails
- One shared workspace paired with exactly two email addresses
- Inbox, Today, All tasks, Completed, and custom lists
- Quick-add parsing for natural dates, `!1`/`!2`/`!3` priorities, and `#tags`
- Task notes, due dates, priorities, tags, completion, and trash
- Responsive three-pane layout with a collapsible sidebar and slide-over editor
- Firestore offline persistence and multi-tab support
- Installable PWA with app-shell caching and update prompts
- Light/dark themes and GitHub Pages deployment

The MVP intentionally does not include AI features, productivity timers, analytics, calendar sync, or general multi-user sharing.

## Local development

Use Node.js 24.12 or newer.

```bash
npm ci
cp .env.example .env
npm run dev
```

Fill in `.env` with the web app configuration from your Firebase project. The app displays a setup screen until all six `VITE_FIREBASE_*` values are present.

```bash
npm run test
npm run typecheck
npm run build
```

## Firebase setup

1. Create a Firebase project and register a web app.
2. Enable **Authentication → Sign-in method → Email/Password** and, optionally, **GitHub**.
3. Create a **Cloud Firestore** database.
4. Deploy the included rules:

   ```bash
   firebase deploy --only firestore:rules
   ```

5. Add `HeroWithABeanie.github.io` and any custom domain to **Authentication → Settings → Authorized domains**.
6. For email/password accounts, users must verify their email before workspace access is granted.

### Shared workspace setup

Each person creates their own Firebase account and verifies their email. One person signs in and chooses **Create your shared workspace**, then enters the other person's email. The workspace stores exactly those two verified email addresses. The second person can create their account later and gain access after verifying that email.

Membership is deliberately fixed at two people. Tasks and lists carry the same two-email access list so Firestore can authorize the app's queries without a general roles or invitations system. Workspace ownership and membership fields cannot be changed by task editors.

## Data model

```text
workspaces/{workspaceId}
  name, ownerId, memberEmails[2], createdAt

lists/{listId}
  workspaceId, memberEmails[2], name, emoji, color, position, createdBy

tasks/{taskId}
  workspaceId, memberEmails[2], listId, createdBy, assigneeId,
  title, notes, status, priority, dueAt, completedAt,
  tagIds, position, createdAt, updatedAt
```

Smart views are client-side queries over these documents. Firestore rules require a verified email, restrict reads and writes to the paired emails, validate task fields, and prevent editors from changing workspace membership.

## GitHub Pages deployment

The included workflow runs tests and builds the app on pushes to `main`. It deploys `dist` using GitHub Actions Pages.

1. In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the source.
2. Add the six `VITE_FIREBASE_*` values as repository Actions secrets using the names in `.github/workflows/deploy-pages.yml`.
3. Push to `main` to trigger deployment.

For a project site, the workflow builds with `/<repository-name>/` as the base path. For a user/organization site or custom domain, set the workflow's `VITE_BASE_PATH` to `/`. Hash routing is used so deep links work without server rewrite rules.

## PWA behavior

The service worker precaches the versioned app shell and static assets. Navigation falls back to the app shell for offline use, while Firestore's persistent local cache synchronizes task data when connectivity returns. A new service worker triggers an explicit reload prompt rather than silently replacing an open app.
