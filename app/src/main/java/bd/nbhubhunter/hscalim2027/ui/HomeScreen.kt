package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Assessment
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.Calculate
import androidx.compose.material.icons.rounded.Event
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Quiz
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.data.ContentItemEntity
import bd.nbhubhunter.hscalim2027.viewmodel.AppUiState

private data class ServiceLink(
    val route: String,
    val icon: ImageVector,
    val titleBn: String,
    val titleEn: String,
    val descriptionBn: String,
    val descriptionEn: String
)

private val services = listOf(
    ServiceLink("notices", Icons.Rounded.Notifications, "নোটিশ", "Notices", "বোর্ডের সর্বশেষ ঘোষণা", "Latest board notices"),
    ServiceLink("syllabus", Icons.Rounded.MenuBook, "সিলেবাস ও বই", "Syllabus & books", "কারিকুলাম ও ফ্রি PDF", "Curriculum and free PDFs"),
    ServiceLink("routine", Icons.Rounded.Event, "পরীক্ষার রুটিন", "Exam routine", "অফিশিয়াল তারিখ যাচাই", "Verify official dates"),
    ServiceLink("questions", Icons.Rounded.Quiz, "প্রশ্ন অনুশীলন", "Question practice", "Bilingual MCQ practice", "Bilingual MCQ practice"),
    ServiceLink("result", Icons.Rounded.Assessment, "ফলাফল", "Result", "অফিশিয়াল পোর্টাল ও API", "Official portal and API"),
    ServiceLink("gpa", Icons.Rounded.Calculate, "GPA ক্যালকুলেটর", "GPA calculator", "অফলাইনে হিসাব", "Calculate offline"),
    ServiceLink("bookmarks", Icons.Rounded.Bookmark, "সংরক্ষিত", "Bookmarks", "আপনার saved items", "Your saved items"),
    ServiceLink("sources", Icons.Rounded.Link, "উৎস ও রিসার্চ", "Sources & research", "যাচাইকৃত লিংক", "Verified research links"),
    ServiceLink("settings", Icons.Rounded.Settings, "সেটিংস", "Settings", "Sync ও cache", "Sync and cache")
)

@Composable
fun HomeScreen(
    items: List<ContentItemEntity>,
    syncState: AppUiState,
    onNavigate: (String) -> Unit,
    onRefresh: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            GlassCard {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .backgroundGlassIcon()
                    ) {
                        Icon(
                            Icons.Rounded.School,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.align(Alignment.Center)
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text("HSC / Alim 2027", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text("বাংলা + English", style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary)
                        Text("Free • online + offline • no ads", style = MaterialTheme.typography.bodySmall)
                    }
                }
                Spacer(Modifier.height(12.dp))
                GlassPill("0 cost app • ফ্রি অ্যাপ")
            }
        }
        item { SyncStatusBanner(syncState, onRefresh) }
        item {
            Text("সব সেবা / All services", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        }
        item { ServiceGrid(onNavigate = onNavigate) }
        item {
            Text("সাম্প্রতিক নোটিশ / Latest notices", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        }
        val notices = items.filter { it.type == "notice" }.take(3)
        if (notices.isEmpty()) {
            item {
                InfoBanner(
                    "এখনও কোনো প্রকাশিত নোটিশ নেই। অনলাইন sync বা ওয়েবসাইট থেকে নতুন তথ্য যোগ করুন।",
                    "No published notices yet. Sync online or add real content from the website admin."
                )
            }
        } else {
            items(notices, key = { it.id }) { notice ->
                GlassCard(onClick = { onNavigate("detail/${notice.id}") }) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        GlassPill(typeLabel(notice.type))
                        if (!notice.verified) GlassPill("Unverified / যাচাই প্রয়োজন")
                    }
                    Spacer(Modifier.height(8.dp))
                    Text(notice.titleBn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Text(notice.titleEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("Open detail ↗", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
        item {
            Text(
                "No ads • no subscriptions • no paid backend\nবিজ্ঞাপন নেই • সাবস্ক্রিপশন নেই • পেইড ব্যাকএন্ড নেই",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
            )
        }
    }
}

/** One column on small phones and two columns when there is enough width. */
@Composable
private fun ServiceGrid(onNavigate: (String) -> Unit) {
    BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
        if (maxWidth < 430.dp) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                services.forEach { service ->
                    ServiceCard(service, Modifier.fillMaxWidth()) { onNavigate(service.route) }
                }
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                services.chunked(2).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        row.forEach { service ->
                            ServiceCard(service, Modifier.weight(1f)) { onNavigate(service.route) }
                        }
                        if (row.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
private fun ServiceCard(service: ServiceLink, modifier: Modifier, onClick: () -> Unit) {
    // Minimum height keeps the grid tidy; content can grow instead of being clipped.
    GlassCard(modifier = modifier.heightIn(min = 176.dp), onClick = onClick, contentPadding = 16.dp) {
        Icon(service.icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(28.dp))
        Spacer(Modifier.height(10.dp))
        Text(service.titleBn, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        Text(service.titleEn, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
        Text(service.descriptionBn, style = MaterialTheme.typography.bodySmall)
        Text(service.descriptionEn, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(10.dp))
        Text("Open ↗", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun Modifier.backgroundGlassIcon() = this
    .background(
        MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.85f),
        androidx.compose.foundation.shape.CircleShape
    )
