package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Cancel
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.data.QuestionEntity
import bd.nbhubhunter.hscalim2027.data.optionList

@Composable
fun QuestionBankScreen(questions: List<QuestionEntity>) {
    var subject by remember { mutableStateOf("All") }
    val answers = remember { mutableStateMapOf<String, Int>() }
    val subjects = listOf("All") + questions.map { it.subject }.distinct().sorted()
    val visible = questions.filter { subject == "All" || it.subject == subject }
    val correct = visible.count { answers[it.id] == it.correctOption }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "প্রশ্ন অনুশীলন",
                "Question practice",
                "বাংলা + English MCQ • instant feedback",
                "Bilingual MCQ • instant feedback"
            )
        }
        item {
            InfoBanner(
                "এগুলো original practice question, বোর্ডের official question নয়। নিজের preparation যাচাই করুন।",
                "These are original practice questions, not official board questions. Use them for self-preparation."
            )
        }
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(subjects) { itemSubject ->
                    FilterChip(
                        selected = subject == itemSubject,
                        onClick = { subject = itemSubject },
                        label = { Text(itemSubject) }
                    )
                }
            }
        }
        item {
            GlassCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Correct so far / এখন পর্যন্ত সঠিক", style = MaterialTheme.typography.titleSmall)
                        Text("Answers stay on this device", style = MaterialTheme.typography.bodySmall)
                    }
                    Text("$correct / ${visible.size}", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
        if (visible.isEmpty()) {
            item { InfoBanner("এখনও কোনো প্রশ্ন প্রকাশিত হয়নি।", "No questions published yet. Sync or add real questions from admin.") }
        } else {
            items(visible, key = { it.id }) { question ->
                QuestionCard(
                    question = question,
                    selected = answers[question.id],
                    onAnswer = { answers[question.id] = it },
                    onReset = { answers.remove(question.id) }
                )
            }
        }
    }
}

@Composable
private fun QuestionCard(
    question: QuestionEntity,
    selected: Int?,
    onAnswer: (Int) -> Unit,
    onReset: () -> Unit
) {
    val options = question.optionList()
    GlassCard {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            GlassPill(question.subject)
            GlassPill("Practice")
        }
        Spacer(Modifier.height(12.dp))
        Text(question.questionBn, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        Text(question.questionEn, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            options.forEachIndexed { index, option ->
                val isSelected = selected == index
                val isCorrect = index == question.correctOption
                val showCorrect = selected != null && isCorrect
                val showWrong = isSelected && !isCorrect
                val optionColor = when {
                    showCorrect -> Color(0xFF2E7D32).copy(alpha = 0.16f)
                    showWrong -> Color(0xFFB3261E).copy(alpha = 0.14f)
                    else -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.48f)
                }
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = selected == null) { onAnswer(index) },
                    shape = RoundedCornerShape(16.dp),
                    color = optionColor,
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        if (showCorrect || showWrong) Color.Transparent else MaterialTheme.colorScheme.outline.copy(alpha = 0.25f)
                    )
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Surface(shape = CircleShape, color = MaterialTheme.colorScheme.primary.copy(alpha = 0.14f)) {
                            Text(
                                text = ('A'.code + index).toChar().toString(),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                color = MaterialTheme.colorScheme.primary,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(option.bn, style = MaterialTheme.typography.bodyMedium)
                            Text(option.en, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        if (showCorrect) Icon(Icons.Rounded.CheckCircle, contentDescription = "Correct", tint = Color(0xFF2E7D32))
                        if (showWrong) Icon(Icons.Rounded.Cancel, contentDescription = "Incorrect", tint = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
        if (selected != null) {
            Spacer(Modifier.height(12.dp))
            Text(
                if (selected == question.correctOption) "Correct! / সঠিক উত্তর!" else "Not quite. Correct answer: ${('A'.code + question.correctOption).toChar()} / সঠিক উত্তর: ${('A'.code + question.correctOption).toChar()}",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = if (selected == question.correctOption) Color(0xFF2E7D32) else MaterialTheme.colorScheme.error
            )
            Text(question.explanationBn, style = MaterialTheme.typography.bodySmall)
            Text(question.explanationEn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            TextButton(onClick = onReset) { Text("Try again / আবার চেষ্টা") }
        }
    }
}
