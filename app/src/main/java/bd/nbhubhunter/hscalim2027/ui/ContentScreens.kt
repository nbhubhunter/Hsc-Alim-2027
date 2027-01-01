package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.data.ContentItemEntity

@Composable
fun ContentListScreen(
    type: String,
    items: List<ContentItemEntity>,
    bookmarkIds: Set<String>,
    onNavigate: (String) -> Unit,
    onToggleBookmark: (String) -> Unit
) {
    var query by remember(type) { mutableStateOf("") }
    val titleBn = when (type) {
        "notice" -> "নোটিশ বোর্ড"
        "syllabus" -> "সিলেবাস ও পাঠ্যপুস্তক"
        "routine" -> "পরীক্ষার রুটিন"
        else -> "কন্টেন্ট"
    }
    val titleEn = when (type) {
        "notice" -> "Notice board"
        "syllabus" -> "Syllabus & textbooks"
        "routine" -> "Exam routine"
        else -> "Content"
    }
    val visibleItems = items.filter { item ->
        val typeMatches = when (type) {
            "syllabus" -> item.type == "syllabus" || (item.type == "service" && item.category == "Books")
            else -> item.type == type
        }
        val searchText = "${item.titleBn} ${item.titleEn} ${item.summaryBn} ${item.summaryEn} ${item.category}"
        typeMatches && (query.isBlank() || searchText.contains(query, ignoreCase = true))
    }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                titleBn = titleBn,
                titleEn = titleEn,
                subtitleBn = "অফলাইনে cached • অনলাইনে sync",
                subtitleEn = "Cached offline • synced online"
            )
        }
        item {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("Search / খুঁজুন") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(20.dp)
            )
        }
        if (type == "routine") {
            item {
                InfoBanner(
                    "সতর্কতা: অনির্ভরযোগ্য তারিখ যোগ করা হয়নি। বোর্ডের অফিসিয়াল নোটিশই চূড়ান্ত।",
                    "Warning: unverified dates are not embedded. The official board notice is final."
                )
            }
        }
        item {
            Text("${visibleItems.size} item(s) / আইটেম", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        if (visibleItems.isEmpty()) {
            item {
                InfoBanner("কোনো item পাওয়া যায়নি", "No items found. Try another search or sync online.")
            }
        } else {
            items(visibleItems, key = { it.id }) { item ->
                ContentCard(
                    item = item,
                    bookmarked = item.id in bookmarkIds,
                    onOpen = { onNavigate("detail/${item.id}") },
                    onBookmark = { onToggleBookmark(item.id) }
                )
            }
        }
    }
}

@Composable
private fun ContentCard(
    item: ContentItemEntity,
    bookmarked: Boolean,
    onOpen: () -> Unit,
    onBookmark: () -> Unit
) {
    GlassCard(onClick = onOpen) {
        Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    GlassPill(typeLabel(item.type))
                    if (item.verified) GlassPill("Verified ✓")
                    else GlassPill("Unverified / যাচাই প্রয়োজন")
                }
                Text(item.titleBn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text(item.titleEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                Text(item.summaryBn, style = MaterialTheme.typography.bodyMedium)
                Text(item.summaryEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                if (item.date.isNotBlank()) {
                    Text("Listed: ${item.date}", style = MaterialTheme.typography.labelSmall)
                }
            }
            IconButton(onClick = onBookmark) {
                Icon(
                    if (bookmarked) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                    contentDescription = if (bookmarked) "Remove bookmark" else "Save bookmark",
                    tint = if (bookmarked) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(24.dp)
                )
            }
        }
    }
}

@Composable
fun BookmarksScreen(
    items: List<ContentItemEntity>,
    bookmarkIds: Set<String>,
    onNavigate: (String) -> Unit,
    onToggleBookmark: (String) -> Unit
) {
    val saved = items.filter { it.id in bookmarkIds }
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "সংরক্ষিত আইটেম",
                "Saved items",
                "ইন্টারনেট ছাড়াই আপনার bookmark গুলো দেখুন।",
                "Your bookmarks are available offline."
            )
        }
        if (saved.isEmpty()) {
            item {
                InfoBanner(
                    "এখনো কিছু bookmark করা হয়নি। Notice বা Syllabus থেকে bookmark আইকনে tap করুন।",
                    "No bookmarks yet. Tap the bookmark icon on a notice or syllabus item."
                )
            }
        } else {
            items(saved, key = { it.id }) { item ->
                ContentCard(
                    item = item,
                    bookmarked = true,
                    onOpen = { onNavigate("detail/${item.id}") },
                    onBookmark = { onToggleBookmark(item.id) }
                )
            }
        }
    }
}

@Composable
fun DetailScreen(
    item: ContentItemEntity?,
    bookmarked: Boolean,
    onToggleBookmark: () -> Unit
) {
    if (item == null) {
        Column(modifier = Modifier.padding(20.dp)) {
            InfoBanner("Item না পাওয়া গেছে", "Item not found. It may have been removed by a sync.")
        }
        return
    }
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            GlassCard {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    GlassPill(typeLabel(item.type))
                    if (item.verified) GlassPill("Verified source ✓")
                    else GlassPill("Verify before use")
                }
                Spacer(Modifier.height(12.dp))
                Text(item.titleBn, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(item.titleEn, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
                if (item.date.isNotBlank()) Text("Listed: ${item.date}", style = MaterialTheme.typography.labelLarge)
            }
        }
        item {
            GlassCard {
                Text("বিবরণ / Details", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(10.dp))
                Text(item.bodyBn, style = MaterialTheme.typography.bodyLarge)
                Spacer(Modifier.height(10.dp))
                Text(item.bodyEn, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        if (item.sourceUrl.isNotBlank()) {
            item {
                GlassCard {
                    Text("Official / reference link", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    OpenLinkButton(item.sourceUrl)
                }
            }
        }
        item {
            GlassCard(onClick = onToggleBookmark) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(
                        if (bookmarked) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary
                    )
                    Text(if (bookmarked) "Bookmark saved ✓" else "Save for offline / অফলাইনের জন্য save")
                }
            }
        }
    }
}

@Composable
fun SourcesScreen(items: List<ContentItemEntity>) {
    val sources = items.filter { it.type == "source" }
    val context = androidx.compose.ui.platform.LocalContext.current
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "উৎস ও রিসার্চ নোট",
                "Sources & research notes",
                "ফ্রি ডেটা সোর্স এবং verification নীতি।",
                "Free data sources and verification policy."
            )
        }
        item {
            InfoBanner(
                "অ্যাপটি free: কোনো ad, subscription বা paid backend নেই। সরকারি ফর্ম/SMS-এর নিজস্ব ফি থাকতে পারে; অ্যাপ সেগুলো বিক্রি করে না।",
                "The app is free: no ads, subscriptions or paid backend. Government forms/SMS may have their own fees; the app does not sell them."
            )
        }
        item {
            GlassCard {
                Text("Online + offline analysis", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(
                    "Vercel/Turso JSON API (or GitHub fallback) → OkHttp → Room SQLite. A fully validated remote payload replaces the cache in one transaction. If the network or source fails, the previous cache remains available.",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
        item {
            GlassCard {
                Text("Routine research caution", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(
                    "Search results for the 2027 routine were inconsistent. No tentative date is presented as official. Always verify BMEB for Alim and the relevant general board for HSC.",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
        items(sources, key = { it.id }) { source ->
            GlassCard(onClick = { openUrl(context, source.sourceUrl) }) {
                GlassPill(if (source.verified) "Official source ✓" else "Reference / unverified")
                Text(source.titleBn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text(source.titleEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                Text(source.summaryBn, style = MaterialTheme.typography.bodyMedium)
                Text("Open link ↗", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}
