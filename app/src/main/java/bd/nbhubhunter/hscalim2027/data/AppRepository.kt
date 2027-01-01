package bd.nbhubhunter.hscalim2027.data

import android.content.Context
import android.util.Base64
import androidx.room.withTransaction
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.util.concurrent.TimeUnit

data class SyncResult(
    val success: Boolean,
    val messageBn: String,
    val messageEn: String,
    val syncedAt: Long,
    val apkUrl: String = "",
    val maintenanceMode: Boolean = false
)

/**
 * Room is the offline source of truth. Remote data is fully parsed and validated before
 * a single transaction replaces the cache, so a bad response cannot erase working data.
 */
class AppRepository(context: Context) {
    private val appContext = context.applicationContext
    private val db = AppDatabase.get(appContext)
    private val gson = Gson()
    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build()

    val items: Flow<List<ContentItemEntity>> = db.contentDao().observeAll()
    val questions: Flow<List<QuestionEntity>> = db.questionDao().observeAll()
    val bookmarkIds: Flow<Set<String>> = db.bookmarkDao().observeAll().map { rows ->
        rows.mapTo(mutableSetOf()) { it.itemId }
    }

    suspend fun seedIfNeeded() = withContext(Dispatchers.IO) {
        if (db.contentDao().count() == 0 && db.questionDao().count() == 0) {
            val json = runCatching {
                appContext.assets.open("seed_database.json").bufferedReader().use { it.readText() }
            }.getOrNull() ?: return@withContext
            val payload = runCatching { gson.fromJson(json, DatabasePayload::class.java) }.getOrNull()
            if (payload != null && validatePayload(payload) == null &&
                (payload.items.isNotEmpty() || payload.questions.isNotEmpty())
            ) {
                savePayload(payload)
            }
        }
    }

    suspend fun refresh(): SyncResult = withContext(Dispatchers.IO) {
        try {
            val request = Request.Builder()
                .url(RemoteConfig.DATABASE_URL)
                .header("Accept", "application/json")
                .header("User-Agent", "Hsc-Alim-2027-Android")
                .build()
            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) {
                    return@withContext SyncResult(
                        false,
                        "অনলাইন ডাটাবেসে প্রবেশ করা যায়নি; saved cache দেখানো হচ্ছে।",
                        "Could not reach the online database; showing saved cache. (HTTP ${response.code})",
                        0L
                    )
                }
                val body = response.body?.string().orEmpty()
                if (body.length > MAX_PAYLOAD_CHARS) {
                    return@withContext invalidResponse("Payload is too large")
                }
                val payload = parsePayload(body)
                val validationError = validatePayload(payload)
                if (validationError != null) return@withContext invalidResponse(validationError)
                if (payload.maintenanceMode) {
                    return@withContext SyncResult(
                        false,
                        "ওয়েবসাইটে maintenance mode চালু আছে; saved cache ব্যবহার করা হচ্ছে।",
                        "The website is in maintenance mode; showing the saved cache.",
                        0L,
                        payload.apkUrl,
                        maintenanceMode = true
                    )
                }
                // An empty remote response is not allowed to wipe a working offline cache.
                if (payload.items.isEmpty() && payload.questions.isEmpty()) {
                    return@withContext invalidResponse("No published content")
                }
                savePayload(payload)
                val now = System.currentTimeMillis()
                db.syncMetadataDao().save(
                    SyncMetadataEntity(1, now, payload.version, "")
                )
                SyncResult(
                    true,
                    "ডাটাবেস আপডেট হয়েছে; offline cache তৈরি।",
                    "Database updated; offline cache is ready.",
                    now,
                    payload.apkUrl
                )
            }
        } catch (e: Exception) {
            SyncResult(
                false,
                "ইন্টারনেট বা ডাটাবেস unavailable; saved cache ব্যবহার করা হচ্ছে।",
                "Internet or database is unavailable; using the saved cache.",
                0L
            )
        }
    }

    suspend fun getLastSync(): SyncMetadataEntity? = db.syncMetadataDao().get()

    suspend fun toggleBookmark(itemId: String) {
        val existing = db.bookmarkDao().find(itemId)
        if (existing == null) {
            db.bookmarkDao().add(BookmarkEntity(itemId, System.currentTimeMillis()))
        } else {
            db.bookmarkDao().remove(itemId)
        }
    }

    suspend fun resetCache() = withContext(Dispatchers.IO) {
        db.withTransaction {
            db.contentDao().deleteAll()
            db.questionDao().deleteAll()
        }
        seedIfNeeded()
    }

    private suspend fun savePayload(payload: DatabasePayload) = withContext(Dispatchers.IO) {
        val now = System.currentTimeMillis()
        val contentRows = payload.items.map { it.toEntity(now) }
        val questionRows = payload.questions.map { it.toEntity(gson, now) }
        db.withTransaction {
            db.contentDao().deleteAll()
            db.questionDao().deleteAll()
            db.contentDao().upsertAll(contentRows)
            db.questionDao().upsertAll(questionRows)
        }
    }

    private fun invalidResponse(detail: String): SyncResult = SyncResult(
        false,
        "ডাটাবেসের ফরম্যাট ঠিক নেই; saved cache রাখা হয়েছে।",
        "The database format is invalid ($detail); saved cache was kept.",
        0L
    )

    private fun parsePayload(body: String): DatabasePayload {
        if (body.isBlank()) throw IllegalArgumentException("Empty response")
        val direct = runCatching { gson.fromJson(body, DatabasePayload::class.java) }.getOrNull()
        if (direct != null && direct.version > 0) return direct

        // Also accept the normal GitHub Contents API JSON response for easy maintenance.
        val wrapper = gson.fromJson(body, GitHubContent::class.java)
            ?: throw IllegalArgumentException("Missing content")
        val encoded = wrapper.content
            ?: throw IllegalArgumentException("Missing content")
        val decoded = String(
            Base64.decode(encoded.replace("\\n", "").replace("\n", ""), Base64.DEFAULT),
            Charsets.UTF_8
        )
        return gson.fromJson(decoded, DatabasePayload::class.java)
            ?: throw IllegalArgumentException("Empty database")
    }

    private fun validatePayload(payload: DatabasePayload): String? {
        if (payload.version <= 0) return "invalid version"
        val contentIds = payload.items.map { it.id }
        if (contentIds.any { it.isBlank() } || contentIds.distinct().size != contentIds.size) {
            return "invalid or duplicate content id"
        }
        if (payload.items.any { it.titleBn.isBlank() || it.titleEn.isBlank() }) {
            return "content requires bilingual titles"
        }
        val questionIds = payload.questions.map { it.id }
        if (questionIds.any { it.isBlank() } || questionIds.distinct().size != questionIds.size) {
            return "invalid or duplicate question id"
        }
        if (payload.questions.any { question ->
                question.questionBn.isBlank() || question.questionEn.isBlank() ||
                    question.options.size != 4 || question.correctOption !in question.options.indices ||
                    question.options.any { it.bn.isBlank() || it.en.isBlank() }
            }
        ) {
            return "question requires bilingual text and four valid options"
        }
        return null
    }

    private data class GitHubContent(val content: String? = null)

    private companion object {
        const val MAX_PAYLOAD_CHARS = 5_000_000
    }
}
