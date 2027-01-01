# HSC/Alim 2027 — Android app + web admin

A bilingual (বাংলা + English) native Android study companion for HSC and Alim 2027, with a public Next.js website and an authenticated administration panel. The app and website are designed to use free infrastructure: Android/Room on the device, Turso for the remote database, and Vercel for the website/API.

## Included app services

- Notice board with official BMEB/NCTB/general-board source links
- Syllabus, marks-distribution and free textbook links
- Exam-routine verification screen; unverified dates are never presented as final
- Original bilingual MCQ practice with instant feedback and explanations
- Result lookup through the official portal and a clearly labelled experimental third-party API
- Offline GPA estimator with grade scale and an estimate warning
- Bookmarks, full-text search, detail views and sources/research screen
- Sync/cache settings, maintenance-mode awareness and website-controlled APK link
- Light/dark Material 3 theme with HyperOS Liquid Glass-inspired translucent surfaces, gradients, rounded cards, borders and highlights

The app has **no ads, subscriptions, in-app purchases or paid backend**. Official government forms, SMS and other services may have their own fees; the app does not sell or charge for them.

## Architecture

```text
Vercel /api/content  (public content only; Turso is server-side)
        |
        v
OkHttp (validated online refresh, with GitHub JSON fallback)
        |
        v
Room SQLite (content_items, questions, bookmarks, sync_metadata)
        |
        v
Jetpack Compose UI (always reads the local cache)
```

1. On first launch, the bundled content seed is loaded only if Room is empty and the seed passes validation.
2. A remote payload is parsed and fully validated before one transaction replaces the cache. Invalid, empty or oversized payloads leave the previous cache intact.
3. Website `maintenanceMode` pauses remote replacement while keeping the offline cache available.
4. Network/source failures preserve the last cached rows and bookmarks.
5. Roll/registration numbers entered in Result are used only for that request and are not saved by the app.
6. Turso credentials, admin passwords and admin session tokens are never included in the Android APK or public browser code.

The default Android endpoint is the public `main` branch JSON fallback. To use the deployed website, build with `CONTENT_API_URL=https://<your-project>.vercel.app/api/content` (see [DEPLOYMENT.md](DEPLOYMENT.md)).

## Public website and admin panel

The `web/` directory contains a Next.js App Router application:

- public notices, syllabus, routine, sources, result guidance, privacy and GPA calculator pages;
- `/api/content` and `/api/app-config` for public app synchronization/configuration;
- `/admin/login` with an HTTP-only, Secure (production), SameSite=Strict session cookie;
- authenticated admin pages for content, bilingual questions, student records, app settings and audit history;
- student records are available only through authenticated admin APIs/pages, never in the public payload;
- student creation/update requires an explicit consent confirmation and writes an audit event;
- parameterized SQL, validation, password hashing with bcrypt, signed JWT sessions and security headers.

No demo student, notice, routine or result record is inserted by the schema or setup scripts. Original practice questions are study material, not official board question papers; unverified claims remain labelled.

## Setup and deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for Turso, Vercel, admin account and Android endpoint setup. Live deployment requires the repository owner's Turso/Vercel account and environment secrets; this repository does not contain or request those secrets in source control. A free Vercel subdomain is available with a Vercel project. A custom free domain is not guaranteed and depends on the registrar/DNS/provider.

## Build and verification

Android requirements: JDK 17, Android SDK 35 and the included Gradle wrapper.

```bash
./gradlew testDebugUnitTest assembleDebug
```

Website requirements: Node.js 22+.

```bash
cd web
npm ci
npm run typecheck
npm run build
```

GitHub Actions workflows:

- `.github/workflows/android.yml` — unit tests and installable debug APK artifact;
- `.github/workflows/web.yml` — website dependency install, TypeScript check and production build;
- `.github/workflows/ui-audit.yml` — emulator launch, rendered screen capture and screenshot artifact.

The repository also contains research and verification notes in [RESEARCH.md](RESEARCH.md).

## Project layout

```text
app/src/main/java/bd/nbhubhunter/hscalim2027/
  data/       Room entities, DAOs, repository, payload validation and remote APIs
  ui/         Compose theme, adaptive glass components and all screens
  viewmodel/  sync state, connectivity and bookmark actions
app/src/test/              payload validation unit tests
app/src/main/assets/seed_database.json
database.json                 GitHub fallback content
web/                          public website, admin panel, Turso schema and setup scripts
.github/workflows/            Android, website and rendered UI CI
```
