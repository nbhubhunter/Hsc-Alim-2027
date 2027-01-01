package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.BuildConfig
import bd.nbhubhunter.hscalim2027.viewmodel.AppUiState

@Composable
fun SettingsScreen(
    state: AppUiState,
    onRefresh: () -> Unit,
    onResetCache: () -> Unit
) {
    var confirmReset by remember { mutableStateOf(false) }
    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "সেটিংস",
                "Settings",
                "Sync, offline cache ও app information",
                "Sync, offline cache and app information"
            )
        }
        item { SyncStatusBanner(state, onRefresh) }
        item {
            GlassCard {
                Text("Free by design / ফ্রি নকশা", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "No ads, no in-app purchases, no paid backend and no API key for the content database. Official government services may have their own rules or fees.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
        item {
            GlassCard {
                Text("Offline database / অফলাইন ডাটাবেস", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(
                    "Room SQLite stores notices, syllabus links, routines, sources and practice questions. A valid online payload refreshes the cache; failed sync keeps the old data.",
                    style = MaterialTheme.typography.bodySmall
                )
                Spacer(Modifier.height(8.dp))
                Button(onClick = onRefresh, modifier = Modifier.fillMaxWidth()) {
                    Text("Sync now / এখন sync")
                }
            }
        }
        if (state.maintenanceMode) {
            item {
                InfoBanner(
                    "ওয়েবসাইট maintenance mode চালু আছে। saved cache নিরাপদ আছে।",
                    "Website maintenance mode is on. Your saved cache is safe."
                )
            }
        }
        if (state.apkUrl.isNotBlank()) {
            item {
                GlassCard {
                    Text("Android APK / APK", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text("Website থেকে প্রকাশিত installable APK ডাউনলোড করুন।", style = MaterialTheme.typography.bodySmall)
                    OpenLinkButton(state.apkUrl, "APK ডাউনলোড", "Download APK")
                }
            }
        }
        item {
            GlassCard {
                Text("Cache / cache", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("Reset clears online cache and restores bundled content when available. Bookmarks are kept.", style = MaterialTheme.typography.bodySmall)
                Spacer(Modifier.height(8.dp))
                TextButton(onClick = { confirmReset = true }) { Text("Reset cache / cache reset") }
            }
        }
        item {
            GlassCard {
                Text("About / সম্পর্কে", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("HSC/Alim 2027 • Native Android • Kotlin + Compose", style = MaterialTheme.typography.bodyMedium)
                Text("Version ${BuildConfig.VERSION_NAME}", style = MaterialTheme.typography.bodySmall)
                Text("Language: বাংলা + English", style = MaterialTheme.typography.bodySmall)
            }
        }
    }

    if (confirmReset) {
        AlertDialog(
            onDismissRequest = { confirmReset = false },
            title = { Text("Reset offline cache?") },
            text = { Text("This clears cached online content and restores bundled content when available. Your bookmarks will be kept.") },
            confirmButton = {
                TextButton(onClick = {
                    confirmReset = false
                    onResetCache()
                }) { Text("Reset") }
            },
            dismissButton = {
                TextButton(onClick = { confirmReset = false }) { Text("Cancel") }
            }
        )
    }
}
