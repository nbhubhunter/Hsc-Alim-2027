package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import java.util.Locale

private data class GpaEstimate(val gpa: Double, val bonus: Double, val hasMainFail: Boolean)

@Composable
fun GpaScreen() {
    var grades by remember { mutableStateOf(List(6) { "" }) }
    var fourthGrade by remember { mutableStateOf("") }
    var estimate by remember { mutableStateOf<GpaEstimate?>(null) }
    var error by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "GPA ক্যালকুলেটর",
                "GPA calculator",
                "সম্পূর্ণ offline • estimate only",
                "Works offline • estimate only"
            )
        }
        item {
            InfoBanner(
                "ছয়টি main subject-এর grade দিন। fourth-subject bonus formula সব বোর্ডে verified নয়; ফলাফল estimate।",
                "Enter six main-subject grades. The fourth-subject bonus formula is not verified for every board; the result is an estimate."
            )
        }
        items(6) { index ->
            OutlinedTextField(
                value = grades[index],
                onValueChange = { value ->
                    grades = grades.toMutableList().also { it[index] = value.uppercase(Locale.US) }
                    estimate = null
                    error = ""
                },
                label = { Text("Main subject ${index + 1} / প্রধান বিষয় ${index + 1}") },
                placeholder = { Text("A+, A, A-, B, C, D or F") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }
        item {
            OutlinedTextField(
                value = fourthGrade,
                onValueChange = {
                    fourthGrade = it.uppercase(Locale.US)
                    estimate = null
                    error = ""
                },
                label = { Text("Fourth subject (optional) / চতুর্থ বিষয়") },
                placeholder = { Text("Optional") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }
        item {
            Button(
                onClick = {
                    val points = grades.map { gradePoint(it) }
                    if (points.any { it == null }) {
                        error = "সব six main subject-এর valid grade দিন। / Enter a valid grade for all six main subjects."
                        estimate = null
                    } else {
                        val mainPoints = points.filterNotNull()
                        val fourthPoint = gradePoint(fourthGrade)
                        val bonus = if (fourthPoint == null) 0.0 else maxOf(0.0, fourthPoint - 2.0)
                        val gpa = ((mainPoints.sum() + bonus) / 6.0).coerceAtMost(5.0)
                        estimate = GpaEstimate(gpa, bonus, mainPoints.any { it == 0.0 })
                        error = ""
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Calculate / হিসাব করুন")
            }
        }
        if (error.isNotBlank()) {
            item { InfoBanner(error, "Please check the grade fields.") }
        }
        estimate?.let { value ->
            item {
                GlassCard {
                    Text("Estimated GPA", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Text(
                        String.format(Locale.US, "%.2f", value.gpa),
                        style = MaterialTheme.typography.displayMedium,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Bold
                    )
                    Text("Fourth-subject bonus: ${String.format(Locale.US, "%.2f", value.bonus)}", style = MaterialTheme.typography.bodyMedium)
                    if (value.hasMainFail) {
                        Text("At least one main subject is F. Verify the official pass/fail rule.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    }
                    Text(
                        "Formula: (main grade points + max(fourth point − 2, 0)) ÷ 6, capped at 5.00. The bonus formula is unverified for some boards; your marksheet and board rules are final.",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
        }
        item {
            GlassCard {
                Text("Grade scale / গ্রেড স্কেল", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("A+ = 5.00 • A = 4.00 • A- = 3.50 • B = 3.00\nC = 2.00 • D = 1.00 • F = 0.00", style = MaterialTheme.typography.bodyMedium)
                OpenLinkButton("https://www.educationboard.gov.bd/computer/grading_system.php", "Board grading reference", "Board grading reference")
            }
        }
    }
}

private fun gradePoint(value: String): Double? {
    return when (value.trim().uppercase(Locale.US).replace("−", "-").replace("–", "-")) {
        "A+" -> 5.0
        "A" -> 4.0
        "A-" -> 3.5
        "B" -> 3.0
        "C" -> 2.0
        "D" -> 1.0
        "F" -> 0.0
        else -> null
    }
}
