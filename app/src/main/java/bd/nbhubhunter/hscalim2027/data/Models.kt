package bd.nbhubhunter.hscalim2027.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.Gson

/** JSON payload shared by the bundled seed file and the remote GitHub file. */
data class DatabasePayload(
    val version: Int = 0,
    val updatedAt: String = "",
    val maintenanceMode: Boolean = false,
    val apkUrl: String = "",
    val siteName: String = "",
    val items: List<ContentItemDto> = emptyList(),
    val questions: List<QuestionDto> = emptyList()
)

data class ContentItemDto(
    val id: String = "",
    val type: String = "notice",
    val category: String = "General",
    val titleBn: String = "",
    val titleEn: String = "",
    val summaryBn: String = "",
    val summaryEn: String = "",
    val bodyBn: String = "",
    val bodyEn: String = "",
    val date: String = "",
    val sourceUrl: String = "",
    val verified: Boolean = false
)

data class QuestionDto(
    val id: String = "",
    val subject: String = "General",
    val questionBn: String = "",
    val questionEn: String = "",
    val options: List<QuestionOptionDto> = emptyList(),
    val correctOption: Int = 0,
    val explanationBn: String = "",
    val explanationEn: String = "",
    val sourceUrl: String = ""
)

data class QuestionOptionDto(
    val bn: String = "",
    val en: String = ""
)

/** Room is the local source of truth; these rows are replaced only after a valid sync. */
@Entity(tableName = "content_items")
data class ContentItemEntity(
    @PrimaryKey val id: String,
    val type: String,
    val category: String,
    val titleBn: String,
    val titleEn: String,
    val summaryBn: String,
    val summaryEn: String,
    val bodyBn: String,
    val bodyEn: String,
    val date: String,
    val sourceUrl: String,
    val verified: Boolean,
    val cachedAt: Long
)

@Entity(tableName = "questions")
data class QuestionEntity(
    @PrimaryKey val id: String,
    val subject: String,
    val questionBn: String,
    val questionEn: String,
    val optionsJson: String,
    val correctOption: Int,
    val explanationBn: String,
    val explanationEn: String,
    val sourceUrl: String,
    val cachedAt: Long
)

data class QuestionOption(val bn: String, val en: String)

fun QuestionEntity.optionList(): List<QuestionOption> {
    return runCatching {
        Gson().fromJson(optionsJson, Array<QuestionOptionDto>::class.java).orEmpty().map {
            QuestionOption(it.bn, it.en)
        }
    }.getOrDefault(emptyList())
}

@Entity(tableName = "bookmarks")
data class BookmarkEntity(
    @PrimaryKey val itemId: String,
    val createdAt: Long
)

@Entity(tableName = "sync_metadata")
data class SyncMetadataEntity(
    @PrimaryKey val id: Int,
    val lastSyncAt: Long,
    val remoteVersion: Int,
    val lastError: String
)

fun ContentItemDto.toEntity(cachedAt: Long = System.currentTimeMillis()): ContentItemEntity {
    return ContentItemEntity(
        id = id,
        type = type,
        category = category,
        titleBn = titleBn,
        titleEn = titleEn,
        summaryBn = summaryBn,
        summaryEn = summaryEn,
        bodyBn = bodyBn,
        bodyEn = bodyEn,
        date = date,
        sourceUrl = sourceUrl,
        verified = verified,
        cachedAt = cachedAt
    )
}

fun QuestionDto.toEntity(gson: Gson, cachedAt: Long = System.currentTimeMillis()): QuestionEntity {
    return QuestionEntity(
        id = id,
        subject = subject,
        questionBn = questionBn,
        questionEn = questionEn,
        optionsJson = gson.toJson(options),
        correctOption = correctOption,
        explanationBn = explanationBn,
        explanationEn = explanationEn,
        sourceUrl = sourceUrl,
        cachedAt = cachedAt
    )
}
