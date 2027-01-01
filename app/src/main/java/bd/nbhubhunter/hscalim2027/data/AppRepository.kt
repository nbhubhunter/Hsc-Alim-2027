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
    val syncedAt: Long
)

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
            val json = appContext.assets.open("seed_database.json").bufferedReader().use { it.readText() }
            val payload = gson.fromJson(json, DatabasePayload::class.java)
            savePayload(payload)
        }
    }

    suspend fun refresh(): SyncResult = withContext(Dispatchers.IO) {
        try {
            val request = Request.Builder()
                .url(RemoteConfig.DATABASE_URL)
                // GitHub Contents API returns the raw file with this media type.
                .header("Accept", "application/vnd.github.raw+json")
                .header("X-GitHub-Api-Version", "2022-11-28")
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
                val payload = parsePayload(body)
                if (payload.version <= 0 || (payload.items.isEmpty() && payload.questions.isEmpty())) {
                    return@withContext SyncResult(
                        false,
                        "ডাটাবেসের ফরম্যাট ঠিক নেই; saved cache রাখা হয়েছে।",
                        "The database format is invalid; saved cache was kept.",
                        0L
                    )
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
                    now
                )
            }
        } catch (e: Exception) {
            SyncResult(
                false,
                "ইন্টারনেট unavailable; saved cache ব্যবহার করা হচ্ছে।",
                "Internet is unavailable; using the saved cache.",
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
            // Replace only after the complete payload has been parsed and validated.
            db.contentDao().deleteAll()
            db.questionDao().deleteAll()
            db.contentDao().upsertAll(contentRows)
            db.questionDao().upsertAll(questionRows)
        }
    }

    private fun parsePayload(body: String): DatabasePayload {
        val direct = runCatching { gson.fromJson(body, DatabasePayload::class.java) }.getOrNull()
        if (direct != null && direct.version > 0) return direct

        // Also accept the normal GitHub Contents API JSON response for easy maintenance.
        val wrapper = gson.fromJson(body, GitHubContent::class.java)
        val encoded = wrapper.content ?: throw IllegalArgumentException("Missing content")
        val decoded = String(
            Base64.decode(encoded.replace("\\n", "").replace("\n", ""), Base64.DEFAULT),
            Charsets.UTF_8
        )
        return gson.fromJson(decoded, DatabasePayload::class.java)
            ?: throw IllegalArgumentException("Empty database")
    }

    private data class GitHubContent(val content: String? = null)
}
