# Free Turso + Vercel deployment guide

This guide configures the source code; it does not create accounts or store credentials. Use the owner's own Turso and Vercel accounts and keep all secrets in their secret managers/environment variables.

## 1. Create the Turso database

Install the Turso CLI and authenticate it in your own environment. Create a database and apply the schema:

```bash
turso db create hsc-alim-2027
turso db shell hsc-alim-2027 < web/db/schema.sql
turso db tokens create hsc-alim-2027
```

If your Turso CLI version uses a different shell syntax, open the database in the Turso dashboard and run `web/db/schema.sql` there. The schema creates tables and indexes only; it inserts no demo or student records.

Copy `web/.env.example` to `web/.env.local` and set:

```text
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your-server-side-token
SESSION_SECRET=a-random-value-with-at-least-32-characters
NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app
```

`Turso` tokens and `SESSION_SECRET` must remain server-only. Do not prefix them with `NEXT_PUBLIC_`.

Apply the same schema remotely and create the first owner account:

```bash
cd web
npm ci
npm run db:migrate
ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='use-a-strong-unique-password' npm run db:create-admin
```

Remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the persistent deployment environment after account creation. The password is hashed with bcrypt; it is not printed or committed.

## 2. Deploy the website to Vercel

1. Push this repository to GitHub.
2. In Vercel, create a project from the GitHub repository and set **Root Directory** to `web`.
3. Add `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` and `SESSION_SECRET` as encrypted Environment Variables for Production (and Preview if desired).
4. Set `NEXT_PUBLIC_SITE_URL` to the generated `https://<project>.vercel.app` URL.
5. Deploy. The free Vercel subdomain is the default free hosting option; a custom domain is not guaranteed to be free and requires suitable registrar/DNS access.

Verify `/api/health` returns a connected database response. Do not expose the Turso token in a browser, Android resource, GitHub Actions log or public repository file.

## 3. Connect the Android app to the website

Build the APK with the public website content endpoint:

```bash
CONTENT_API_URL="https://your-project.vercel.app/api/content" ./gradlew assembleDebug
```

You can also pass it as a Gradle property (`-PCONTENT_API_URL=...`) or configure it as a CI environment variable. Without it, the app uses the public GitHub `main` JSON fallback. Never put an admin token or student database credential in this variable.

In the authenticated admin panel open **অ্যাপ নিয়ন্ত্রণ / App control**:

- set the public HTTPS APK download URL in `apk_url`;
- use `maintenanceMode` to pause app content replacement during maintenance;
- publish content/questions to increment the content database version.

For a free APK distribution option, upload the CI-generated debug APK to a GitHub Release and use its HTTPS release-download URL in `apk_url`. Do not commit a generated APK to Git. A production signed APK should be built with the owner's signing configuration before public distribution.

## 4. Student records and privacy

The admin student form requires explicit consent confirmation before writing. Student records are private to authenticated admins. Keep consent evidence according to your organization's privacy policy, restrict owner account access, and use audit logs to review changes. The public API contains only content, questions and non-sensitive app configuration.

## 5. Routine verification

No authoritative HSC/Alim 2027 routine was verified during the initial research. Do not turn a third-party date into an official routine. Verify the original BMEB notice for Alim and the relevant official board/DSHE notice for HSC before publishing a routine.
