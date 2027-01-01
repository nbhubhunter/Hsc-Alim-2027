package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowDropDown
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import bd.nbhubhunter.hscalim2027.data.RemoteConfig
import bd.nbhubhunter.hscalim2027.data.ResultApi
import bd.nbhubhunter.hscalim2027.data.ResultLookup
import kotlinx.coroutines.launch

private val boards = listOf(
    "dhaka" to "Dhaka / ঢাকা",
    "rajshahi" to "Rajshahi / রাজশাহী",
    "comilla" to "Comilla / কুমিল্লা",
    "jessore" to "Jessore / যশোর",
    "chittagong" to "Chattogram / চট্টগ্রাম",
    "barisal" to "Barishal / বরিশাল",
    "sylhet" to "Sylhet / সিলেট",
    "dinajpur" to "Dinajpur / দিনাজপুর",
    "mymensingh" to "Mymensingh / ময়মনসিংহ",
    "madrasah" to "Madrasah / মাদ্রাসা (Alim)",
    "technical" to "Technical / কারিগরি"
)

@Composable
fun ResultScreen() {
    var exam by remember { mutableStateOf("hsc") }
    var board by remember { mutableStateOf("dhaka") }
    var roll by remember { mutableStateOf("") }
    var registration by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var showApiConsent by remember { mutableStateOf(false) }
    var result by remember { mutableStateOf<ResultLookup?>(null) }
    val scope = rememberCoroutineScope()
    val api = remember { ResultApi() }
    val context = LocalContext.current

    fun requestApiResult() {
        if (loading) return
        showApiConsent = false
        loading = true
        result = null
        scope.launch {
            result = api.lookup(exam, "2027", board, roll, registration)
            loading = false
        }
    }

    LazyColumn(
        modifier = Modifier.padding(horizontal = 16.dp),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            ScreenTitle(
                "ফলাফল দেখুন",
                "Check result",
                "HSC / Alim • official portal or free experimental API",
                "HSC / Alim • official portal or free experimental API"
            )
        }
        item {
            InfoBanner(
                "API সরকারি নয় এবং রোল/রেজিস্ট্রেশন তৃতীয় পক্ষের কাছে যায়। official portal-এ ফলাফল যাচাই করুন।",
                "The API is third-party and receives roll/registration details. Verify the result on the official portal."
            )
        }
        item {
            GlassCard {
                Text("Result lookup / ফলাফল খুঁজুন", style = MaterialTheme.typography.titleLarge, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                Spacer(Modifier.height(12.dp))
                LabeledDropdown(
                    label = "Examination / পরীক্ষা",
                    options = listOf("hsc" to "HSC", "alim" to "Alim / আলিম"),
                    selected = exam,
                    onSelected = {
                        exam = it
                        if (it == "alim") board = "madrasah"
                    }
                )
                Spacer(Modifier.height(10.dp))
                LabeledDropdown(
                    label = "Board / বোর্ড",
                    options = boards,
                    selected = board,
                    onSelected = { board = it }
                )
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = "2027",
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Year / সাল") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = roll,
                    onValueChange = { roll = it },
                    label = { Text("Roll number / রোল") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = registration,
                    onValueChange = { registration = it },
                    label = { Text("Registration number / রেজিস্ট্রেশন") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(14.dp))
                OutlinedButton(
                    onClick = { showApiConsent = true },
                    enabled = roll.isNotBlank() && registration.isNotBlank() && !loading,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (loading) {
                        CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                    } else {
                        Text("Check with free API / ফ্রি API দিয়ে দেখুন")
                    }
                }
                Spacer(Modifier.height(6.dp))
                Button(onClick = { openUrl(context, RemoteConfig.OFFICIAL_RESULT_URL) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Official result portal ↗ / অফিসিয়াল পোর্টাল")
                }
            }
        }
        result?.let { lookup ->
            item {
                GlassCard {
                    Text(lookup.title, style = MaterialTheme.typography.titleLarge, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                    Spacer(Modifier.height(8.dp))
                    Text(lookup.message, style = MaterialTheme.typography.bodyMedium)
                    if (!lookup.success) {
                        Text("Use the official portal for the final result.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
        item {
            GlassCard {
                Text("Privacy / গোপনীয়তা", style = MaterialTheme.typography.titleMedium, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
                Text(
                    "Roll and registration numbers are not saved in the app database. The experimental API receives them with the request and may log them; prefer the official portal.",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }

    if (showApiConsent) {
        AlertDialog(
            onDismissRequest = { showApiConsent = false },
            title = { Text("Third-party result API? / তৃতীয় পক্ষের API?") },
            text = {
                Text(
                    "আপনার রোল ও রেজিস্ট্রেশন নম্বর অনানুষ্ঠানিক তৃতীয় পক্ষের সার্ভিসে পাঠানো হবে। অ্যাপ এগুলো সংরক্ষণ করে না, তবে সার্ভিস request log করতে পারে। ঝুঁকিটি গ্রহণ করলে continuation করুন; চূড়ান্ত ফলাফলের জন্য official portal ব্যবহার করুন।\n\nYour roll and registration number will be sent to an unofficial third-party service. They are not saved by this app, but the provider may log the request. Continue only if you accept this risk; use the official portal for the final result.",
                    style = MaterialTheme.typography.bodyMedium
                )
            },
            confirmButton = {
                TextButton(onClick = { requestApiResult() }) { Text("Continue / চালিয়ে যান") }
            },
            dismissButton = {
                TextButton(onClick = { showApiConsent = false }) { Text("Cancel / বাতিল") }
            }
        )
    }
}

@Composable
private fun LabeledDropdown(
    label: String,
    options: List<Pair<String, String>>,
    selected: String,
    onSelected: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedLabel = options.firstOrNull { it.first == selected }?.second ?: selected
    Text(label, style = MaterialTheme.typography.labelLarge)
    Box {
        OutlinedButton(onClick = { expanded = true }, modifier = Modifier.fillMaxWidth()) {
            Text(selectedLabel, modifier = Modifier.weight(1f))
            Icon(Icons.Rounded.ArrowDropDown, contentDescription = null)
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { (value, text) ->
                DropdownMenuItem(
                    text = { Text(text) },
                    onClick = {
                        onSelected(value)
                        expanded = false
                    }
                )
            }
        }
    }
}
