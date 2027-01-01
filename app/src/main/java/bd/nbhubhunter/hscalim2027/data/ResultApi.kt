package bd.nbhubhunter.hscalim2027.data

import com.google.gson.JsonParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

data class ResultLookup(
    val success: Boolean,
    val title: String,
    val message: String
)

/**
 * Keyless third-party result endpoint found during web research.
 * It is deliberately not presented as an official government API.
 */
class ResultApi {
    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build()

    suspend fun lookup(
        exam: String,
        year: String,
        board: String,
        roll: String,
        registration: String
    ): ResultLookup = withContext(Dispatchers.IO) {
        try {
            // The documented endpoint uses the hsc exam family; Alim uses the madrasah board.
            val apiExam = if (exam == "alim" || exam == "hsc") "hsc" else {
                throw IllegalArgumentException("Unsupported examination")
            }
            val url = "https://api.bangladeshgov.org/?exam=$apiExam" +
                "&year=${encode(year)}&board=${encode(board)}" +
                "&roll=${encode(roll)}&reg=${encode(registration)}"
            val request = Request.Builder().url(url).header("Accept", "application/json").build()
            client.newCall(request).execute().use { response ->
                val body = response.body?.string().orEmpty()
                if (!response.isSuccessful) {
                    return@withContext ResultLookup(
                        false,
                        "Result service unavailable",
                        "HTTP ${response.code}. Please try the official result portal."
                    )
                }
                parseResponse(body)
            }
        } catch (e: Exception) {
            ResultLookup(
                false,
                "Could not reach result service",
                "Check your internet connection or use the official result portal."
            )
        }
    }

    private fun parseResponse(body: String): ResultLookup {
        if (body.isBlank()) return ResultLookup(false, "Empty response", "No result was returned.")
        return runCatching {
            val element = JsonParser.parseString(body)
            if (!element.isJsonObject) return ResultLookup(false, "Unexpected response", body.take(700))
            val obj = element.asJsonObject
            val name = obj.stringOrNull("name")
            val result = obj.stringOrNull("result") ?: obj.stringOrNull("status")
            val gpa = obj.stringOrNull("gpa")
            val error = obj.stringOrNull("error") ?: obj.stringOrNull("message")
            val lines = mutableListOf<String>()
            name?.let { lines += it }
            result?.let { lines += "Result: $it" }
            gpa?.let { lines += "GPA: $it" }
            obj.getAsJsonArray("grades")?.forEach { grade ->
                if (grade.isJsonObject) {
                    val subject = grade.asJsonObject.stringOrNull("subject")
                    val gradeValue = grade.asJsonObject.stringOrNull("grade")
                    if (subject != null || gradeValue != null) {
                        lines += listOfNotNull(subject, gradeValue).joinToString(": ")
                    }
                }
            }
            if (lines.isNotEmpty()) {
                ResultLookup(true, "Result response", lines.joinToString("\n"))
            } else if (error != null) {
                ResultLookup(false, "Result not available", error)
            } else {
                ResultLookup(false, "Result not available", "The service returned no readable result fields.")
            }
        }.getOrElse {
            // Some deployments return an HTML error page instead of JSON.
            val text = body.replace(Regex("<[^>]*>"), " ").replace(Regex("\\s+"), " ").trim()
            ResultLookup(false, "Result not available", text.take(700).ifBlank { "Unexpected response." })
        }
    }

    private fun encode(value: String): String = URLEncoder.encode(value.trim(), "UTF-8")

    private fun com.google.gson.JsonObject.stringOrNull(key: String): String? {
        val value = get(key) ?: return null
        return if (value.isJsonNull) null else runCatching { value.asString }.getOrNull()
    }
}
