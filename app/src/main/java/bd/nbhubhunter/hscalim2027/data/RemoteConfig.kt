package bd.nbhubhunter.hscalim2027.data

/** No API key, account or paid backend is required for the content database. */
object RemoteConfig {
    const val REPOSITORY = "nbhubhunter/Hsc-Alim-2027"
    const val BRANCH = "arena/bd52e40b-hsc-alim-2027"
    const val DATABASE_URL =
        "https://api.github.com/repos/nbhubhunter/Hsc-Alim-2027/contents/database.json?ref=arena%2Fbd52e40b-hsc-alim-2027"
    const val OFFICIAL_RESULT_URL = "https://eduboardresults.gov.bd/"
    const val OFFICIAL_BMEB_URL = "https://bmeb.gov.bd/"
    const val OFFICIAL_NCTB_URL = "https://nctb.gov.bd/"
}
