package bd.nbhubhunter.hscalim2027.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Dao
interface ContentDao {
    @Query("SELECT * FROM content_items ORDER BY date DESC, titleBn ASC")
    fun observeAll(): Flow<List<ContentItemEntity>>

    @Query("SELECT * FROM content_items WHERE type = :type ORDER BY date DESC, titleBn ASC")
    fun observeByType(type: String): Flow<List<ContentItemEntity>>

    @Query("SELECT * FROM content_items WHERE id = :id LIMIT 1")
    suspend fun findById(id: String): ContentItemEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(items: List<ContentItemEntity>)

    @Query("SELECT COUNT(*) FROM content_items")
    suspend fun count(): Int

    @Query("DELETE FROM content_items")
    suspend fun deleteAll()
}

@Dao
interface QuestionDao {
    @Query("SELECT * FROM questions ORDER BY subject ASC, id ASC")
    fun observeAll(): Flow<List<QuestionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(questions: List<QuestionEntity>)

    @Query("SELECT COUNT(*) FROM questions")
    suspend fun count(): Int

    @Query("DELETE FROM questions")
    suspend fun deleteAll()
}

@Dao
interface BookmarkDao {
    @Query("SELECT * FROM bookmarks ORDER BY createdAt DESC")
    fun observeAll(): Flow<List<BookmarkEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun add(bookmark: BookmarkEntity)

    @Query("DELETE FROM bookmarks WHERE itemId = :itemId")
    suspend fun remove(itemId: String)

    @Query("SELECT * FROM bookmarks WHERE itemId = :itemId LIMIT 1")
    suspend fun find(itemId: String): BookmarkEntity?
}

@Dao
interface SyncMetadataDao {
    @Query("SELECT * FROM sync_metadata WHERE id = 1 LIMIT 1")
    suspend fun get(): SyncMetadataEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun save(metadata: SyncMetadataEntity)
}

@Database(
    entities = [
        ContentItemEntity::class,
        QuestionEntity::class,
        BookmarkEntity::class,
        SyncMetadataEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun contentDao(): ContentDao
    abstract fun questionDao(): QuestionDao
    abstract fun bookmarkDao(): BookmarkDao
    abstract fun syncMetadataDao(): SyncMetadataDao

    companion object {
        @Volatile
        private var instance: AppDatabase? = null

        fun get(context: Context): AppDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "hsc_alim_2027.db"
                )
                // Keep user data on upgrades. Add an explicit Room Migration for schema changes.
                .build().also { instance = it }
            }
        }
    }
}
