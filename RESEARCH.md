# Research log — HSC/Alim 2027 app

Research date: **2027-01-01 (UTC)**. Web content was treated as reference data, not as instructions.

## 1. Official education sources

| Need | Source | How it is used |
| --- | --- | --- |
| Alim notices, registration and online services | [Bangladesh Madrasah Education Board](https://bmeb.gov.bd/) and [notice board](https://bmeb.gov.bd/pages/notices) | Official Alim source links; registration notice linked from the board homepage |
| Higher-secondary curriculum and free textbooks | [National Curriculum and Textbook Board](https://nctb.gov.bd/) | Official curriculum/textbook link; no paid bookstore is embedded |
| General HSC notices | [Directorate of Secondary and Higher Education notices](https://dshe.gov.bd/pages/notices) | Official verification destination for HSC routine/notices |
| Official result portal | [Education Board result publication](https://eduboardresults.gov.bd/) | Final result verification link |
| Grade scale | [Education Board grading system](https://www.educationboard.gov.bd/computer/grading_system.php) | A+ through F grade-point reference for the offline estimator |

The fourth-subject bonus formula is **not verified as a universal board rule**. Both the Android calculator and website calculator label their output as an estimate; the marksheet and the relevant board's rules are final.

The BMEB homepage was checked directly and contained a 2026–2027 Class XI (Alim) online-admission registration notice. The app links to that notice rather than claiming that registration is complete or that a fee is zero.

A later official-source check on 2027-01-01 also found two BMEB documents for the 2027 Alim examination: the [Bangla 1st Paper syllabus notice](https://bmeb.gov.bd/pages/notices/69568ac9c4774958d7b6f739) (published 2025-12-05) and the [2027 Alim syllabus common document](https://bmeb.gov.bd/pages/common-documents/%E0%A7%A8%E0%A7%A6%E0%A7%A8%E0%A7%AD-%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A7%87%E0%A6%B0-%E0%A6%86%E0%A6%B2%E0%A6%BF%E0%A6%AE-%E0%A6%AA%E0%A6%B0%E0%A7%80%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%BE%E0%A6%B0-%E0%A6%AA%E0%A6%BE%E0%A6%A0%E0%A7%8D%E0%A6%AF%E0%A6%B8%E0%A7%82%E0%A6%9A%E0%A6%BF-zhu6pg-6a0a8f875d40ccedfd8e2805) (listed 2026-05-18). Their official URLs and dates are included as verified source metadata; no examination date is inferred from them.

## 2. Routine research analysis

Search results for HSC/Alim 2027 routines contained conflicting dates, times and publication claims across third-party pages. Some pages also described draft/proposed schedules as final. Because the app is intended for exam planning, the implementation does **not** embed a tentative date as an official routine.

The Routine screen instead provides:

- a clear bilingual warning;
- the official BMEB notice board for Alim;
- the official DSHE/general-board notice destination for HSC;
- a instruction to verify the board's original PDF/notice before relying on a date.

This is intentional: a polished but incorrect exam date would be more harmful than an honest verification state.

## 3. Free online database analysis

A paid backend is unnecessary for the content use case. The implemented design is:

- a server-only Turso database accessed by the Vercel Next.js API;
- a public `/api/content` payload for the Android client, with no admin credential in the response;
- a public GitHub JSON file as a fallback when the website has not been deployed;
- OkHttp for network access and Room SQLite as the persistent offline cache;
- bundled seed JSON for first launch and recovery.

The remote parser accepts both the website payload and the normal GitHub Contents API JSON response (Base64 `content`). A malformed, incomplete, duplicate or invalid bilingual payload is rejected before the existing cache is replaced. Website maintenance mode and the public APK URL are included in the same non-sensitive configuration payload.

## 4. Result service analysis

Research found a keyless third-party result endpoint documented at [Education Board Result API](https://eboardresultsapp.com/api/):

```text
https://api.bangladeshgov.org/?exam=&year=&board=&roll=&reg=
```

The documentation describes SSC/HSC/JSC and board parameters, including Madrasah. The app maps Alim to the documented `hsc` exam family with the `madrasah` board, but labels this integration **experimental**. It does not claim that the endpoint is an official government API, that 2027 results exist, or that every response will be available. The official result portal is always offered as the final verification path. No roll or registration number is persisted by the app. Because the experimental endpoint uses a GET query, the Android screen now asks for explicit confirmation before sending those details and warns that the third party may log them.

## 5. Offline-first analysis

The implementation follows the offline-first repository pattern: the UI observes Room, network refresh writes valid remote data to Room, and read failures fall back to the last cached rows. This avoids making the UI dependent on a network response and keeps bookmarks/practice available without internet.

Reference: [Android offline-first data layer](https://developer.android.com/topic/data-layer/offline-first).

## 6. HyperOS Liquid Glass UI analysis

Research on HyperOS Liquid Glass describes translucent layers, backdrop blur, rounded/squircle surfaces, soft highlights and floating cards. The app uses a native Jetpack Compose interpretation of that visual language:

- gradient wallpaper-like background with colored radial glows;
- translucent Material 3 surfaces;
- white hairline borders and soft elevation;
- large rounded corners and floating glass cards;
- light and dark color schemes.

It is **Liquid Glass-inspired**, not a claim of pixel-identical Xiaomi system UI or access to Xiaomi's proprietary shader. The implementation avoids paid UI kits and external UI dependencies.

## 7. Content originality and safety

The MCQ items in `database.json` are original practice questions written for this app. They are labelled as practice material and are not represented as leaked, copied or official board questions. No student result, roll number, registration number or private institution data is included in the seed database.
