package bd.nbhubhunter.hscalim2027.ui

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.clip
import androidx.compose.foundation.layout.shadow
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.viewmodel.AppUiState
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun LiquidGlassBackground(content: @Composable () -> Unit) {
    val dark = androidx.compose.foundation.isSystemInDarkTheme()
    val colors = if (dark) {
        listOf(Color(0xFF171321), Color(0xFF102A32), Color(0xFF241A35))
    } else {
        listOf(Color(0xFFF8F5FF), Color(0xFFEAF8F7), Color(0xFFF2EAFF))
    }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.linearGradient(colors))
    ) {
        Box(
            modifier = Modifier
                .matchParentSize()
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color(0xFFB69CFF).copy(alpha = if (dark) 0.22f else 0.28f),
                            Color.Transparent
                        ),
                        center = androidx.compose.ui.geometry.Offset(0.12f, 0.08f),
                        radius = 1100f
                    )
                )
        )
        Box(
            modifier = Modifier
                .matchParentSize()
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color(0xFF70D7D0).copy(alpha = if (dark) 0.14f else 0.20f),
                            Color.Transparent
                        ),
                        center = androidx.compose.ui.geometry.Offset(0.94f, 0.88f),
                        radius = 1000f
                    )
                )
        )
        content()
    }
}

/** A native Compose glass surface: translucent material, hairline border and soft elevation. */
@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    contentPadding: Dp = 20.dp,
    content: @Composable ColumnScope.() -> Unit
) {
    val shape = RoundedCornerShape(28.dp)
    val borderColor = if (androidx.compose.foundation.isSystemInDarkTheme()) {
        Color.White.copy(alpha = 0.14f)
    } else {
        Color.White.copy(alpha = 0.78f)
    }
    // Explicit shape/background/border avoids rectangular content patches seen on
    // some emulator/rendering combinations with elevated Material cards.
    val cardModifier = modifier
        .fillMaxWidth()
        .shadow(2.dp, shape, clip = false)
        .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.82f), shape)
        .border(BorderStroke(1.dp, borderColor), shape)
        .clip(shape)
        .then(if (onClick != null) Modifier.clickable { onClick() } else Modifier)
    Box(modifier = cardModifier) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(contentPadding),
            content = content
        )
    }
}

@Composable
fun GlassPill(text: String, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .background(
                MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.72f),
                RoundedCornerShape(50)
            )
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onPrimaryContainer,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
fun ScreenTitle(
    titleBn: String,
    titleEn: String,
    subtitleBn: String = "",
    subtitleEn: String = ""
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(titleBn, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text(titleEn, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        if (subtitleBn.isNotBlank()) {
            Text(subtitleBn, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        if (subtitleEn.isNotBlank()) {
            Text(subtitleEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun SyncStatusBanner(state: AppUiState, onRefresh: () -> Unit) {
    GlassCard {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Icon(
                    imageVector = if (state.isOnline) Icons.Rounded.CloudDone else Icons.Rounded.CloudOff,
                    contentDescription = null,
                    tint = if (state.isError) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(28.dp)
                )
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(
                        if (state.maintenanceMode) "Maintenance mode" else if (state.isOnline) "Online + offline cache" else "Offline cache",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(state.messageBn, style = MaterialTheme.typography.bodySmall)
                    Text(state.messageEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (state.lastSyncAt > 0L) {
                        Text("Last sync: ${formatTimestamp(state.lastSyncAt)}", style = MaterialTheme.typography.labelSmall)
                    }
                }
            }
            if (state.isSyncing) {
                CircularProgressIndicator(modifier = Modifier.size(24.dp), strokeWidth = 2.dp)
            } else {
                TextButton(onClick = onRefresh, modifier = Modifier.align(Alignment.End)) {
                    Icon(Icons.Rounded.Refresh, contentDescription = "Refresh", modifier = Modifier.size(20.dp))
                    Text("Sync / সিঙ্ক")
                }
            }
        }
    }
}

@Composable
fun InfoBanner(textBn: String, textEn: String) {
    GlassCard {
        Text(textBn, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
        Text(textEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
fun OpenLinkButton(url: String, labelBn: String = "Official source", labelEn: String = "Open official source") {
    val context = LocalContext.current
    if (url.isNotBlank()) {
        TextButton(onClick = { openUrl(context, url) }) {
            Text("$labelBn  ↗  $labelEn")
        }
    }
}

fun openUrl(context: Context, url: String) {
    val uri = Uri.parse(url)
    if (uri.scheme != "https" && uri.scheme != "http") return
    runCatching {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    }
}

fun formatTimestamp(timestamp: Long): String {
    return SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(Date(timestamp))
}

fun typeLabel(type: String): String = when (type) {
    "notice" -> "Notice / নোটিশ"
    "syllabus" -> "Syllabus / সিলেবাস"
    "routine" -> "Routine / রুটিন"
    "service" -> "Free service / ফ্রি সেবা"
    "source" -> "Source / সোর্স"
    else -> type
}
