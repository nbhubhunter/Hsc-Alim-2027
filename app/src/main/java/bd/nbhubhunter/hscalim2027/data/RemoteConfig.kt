package bd.nbhubhunter.hscalim2027.data

import bd.nbhubhunter.hscalim2027.BuildConfig

/** Public endpoints only. Admin credentials and Turso tokens never belong in the APK. */
object RemoteConfig {
    const val REPOSITORY = "nbhubhunter/Hsc-Alim-2027"
    const val BRANCH = "main"

    /**
     * CONTENT_API_URL can point to the deployed Vercel /api/content endpoint at build time.
     * The raw GitHub JSON fallback keeps the app usable before a website deployment exists.
     */
    val DATABASE_URL: String
        get() = BuildConfig.CONTENT_API_URL.ifBlank {
            "https://raw.githubusercontent.com/nbhubhunter/Hsc-Alim-2027/main/database.json"
        }

    const val OFFICIAL_RESULT_URL = "https://eduboardresults.gov.bd/"
    const val OFFICIAL_BMEB_URL = "https://bmeb.gov.bd/"
    const val OFFICIAL_NCTB_URL = "https://nctb.gov.bd/"
}
