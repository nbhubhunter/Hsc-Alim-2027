# HSC/Alim 2027 — native Android app

A bilingual (বাংলা + English), native Android study companion for HSC and Alim 2027. The app is designed to work online and offline, with a free remote JSON database and a Room SQLite cache on the device.

## Included services

- Notice board with official BMEB/NCTB/general-board source links
- Syllabus, marks-distribution and free textbook links
- Exam-routine verification screen (no unverified date is presented as final)
- Original bilingual MCQ practice with instant feedback and explanations
- Result lookup through the official portal and an experimental keyless third-party API
- Offline GPA estimator with fourth-subject bonus and grade scale
- Bookmarks, full-text search and detail views
- Sources/research screen and sync/cache settings
- Light/dark Material 3 theme with HyperOS Liquid Glass-inspired translucent surfaces, gradients, rounded glass cards and borders

The app itself has **no ads, subscriptions, in-app purchases or paid backend**. The content database uses GitHub's public API without an API key. The result API is third-party and experimental; it is not represented as an official government API. Official government forms, SMS and other services may have their own fees—the app does not sell or charge for them.

## Online + offline architecture

```text
GitHub database.json
        |
        v
OkHttp (online refresh, GitHub Contents API raw media type)
        |
        v
Room SQLite (content_items, questions, bookmarks, sync_metadata)
        |
        v
Jetpack Compose UI (always reads the local cache)
```

1. On first launch, `app/src/main/assets/seed_database.json` is loaded into Room if the cache is empty.
2. A valid remote payload is parsed and validated before it replaces the cache in one database transaction.
3. If the network or remote source fails, the previous cache remains available.
4. Bookmarks are stored locally and survive content refreshes.
5. Roll/registration numbers entered in Result are used only for that request and are not saved by the app.

The default remote URL is in `data/RemoteConfig.kt` and points to the public `database.json` on this session's branch. To publish updates, edit the root `database.json`, copy it to `app/src/main/assets/seed_database.json`, and push the same branch. For a production `main`-based app, change the branch/reference in `RemoteConfig.kt` after merging.

## Build

Requirements: JDK 17, Android SDK 35 and Gradle 8.9 (the wrapper is included).

```bash
./gradlew assembleDebug
```

The installable debug APK is generated at:

```text
app/build/outputs/apk/debug/app-debug.apk
```

The repository also includes `.github/workflows/android.yml`. A push to `arena/bd52e40b-hsc-alim-2027` (or a manual workflow dispatch) builds the APK in GitHub Actions and uploads it as the `hsc-alim-2027-native-apk` artifact. GitHub Actions is free for public repositories; no paid build service is used.

## Data and verification policy

- Official sources are linked instead of copying potentially outdated PDFs.
- Public research about the 2027 routine contained conflicting information. The app therefore shows an official-notice verification warning rather than inventing a routine.
- Practice questions are original study material, not board question papers.
- The GPA result is an estimate. The student's marksheet and the education board's rules are final.
- See [RESEARCH.md](RESEARCH.md) for the research log and source URLs.

## Project layout

```text
app/src/main/java/bd/nbhubhunter/hscalim2027/
  data/       Room entities, DAOs, repository, remote and result APIs
  ui/         Compose theme, glass components and all screens
  viewmodel/  sync state, connectivity and bookmark actions
app/src/main/assets/seed_database.json
database.json                 remote/source-of-truth JSON
.github/workflows/android.yml native APK build
```
