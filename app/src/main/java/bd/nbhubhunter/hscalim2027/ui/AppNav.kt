package bd.nbhubhunter.hscalim2027.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Assessment
import androidx.compose.material.icons.rounded.Calculate
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Quiz
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import bd.nbhubhunter.hscalim2027.viewmodel.AppViewModel

private data class BottomItem(
    val route: String,
    val icon: ImageVector,
    val en: String,
    val bn: String
)

private val bottomItems = listOf(
    BottomItem("home", Icons.Rounded.Home, "Home", "হোম"),
    BottomItem("notices", Icons.Rounded.Notifications, "Notice", "নোটিশ"),
    BottomItem("questions", Icons.Rounded.Quiz, "Practice", "প্র্যাকটিস"),
    BottomItem("gpa", Icons.Rounded.Calculate, "GPA", "জিপিএ"),
    BottomItem("settings", Icons.Rounded.Settings, "Settings", "সেটিংস")
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HscAlimApp() {
    val navController = rememberNavController()
    val appViewModel: AppViewModel = viewModel()
    val items by appViewModel.items.collectAsStateWithLifecycle(initialValue = emptyList())
    val questions by appViewModel.questions.collectAsStateWithLifecycle(initialValue = emptyList())
    val bookmarkIds by appViewModel.bookmarkIds.collectAsStateWithLifecycle(initialValue = emptySet())
    val backEntry by navController.currentBackStackEntryAsState()
    val route = backEntry?.destination?.route
    val showBottomBar = route == null || bottomItems.any { it.route == route }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color.Transparent,
                    titleContentColor = MaterialTheme.colorScheme.onSurface,
                    navigationIconContentColor = MaterialTheme.colorScheme.onSurface,
                    actionIconContentColor = MaterialTheme.colorScheme.onSurface
                ),
                title = {
                    Column {
                        Text("HSC / Alim 2027", fontWeight = FontWeight.Bold)
                        Text("বাংলা + English", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    if (!showBottomBar) {
                        IconButton(onClick = { navController.popBackStack() }) {
                            Icon(Icons.Rounded.ArrowBack, contentDescription = "Back")
                        }
                    } else {
                        Icon(Icons.Rounded.School, contentDescription = null)
                    }
                },
                actions = {
                    IconButton(onClick = appViewModel::refresh) {
                        if (appViewModel.uiState.isSyncing) {
                            CircularProgressIndicator(modifier = Modifier.size(22.dp), strokeWidth = 2.dp)
                        } else {
                            Icon(Icons.Rounded.Refresh, contentDescription = "Sync database")
                        }
                    }
                }
            )
        },
        bottomBar = {
            if (showBottomBar) {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.84f)) {
                    bottomItems.forEach { item ->
                        NavigationBarItem(
                            selected = route == item.route,
                            onClick = {
                                navController.navigate(item.route) {
                                    popUpTo("home") { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(item.icon, contentDescription = item.en) },
                            label = {
                                Column {
                                    Text(item.en, fontSize = 10.sp)
                                    Text(item.bn, fontSize = 9.sp)
                                }
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "home",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("home") {
                HomeScreen(
                    items = items,
                    syncState = appViewModel.uiState,
                    onNavigate = { navController.navigate(it) },
                    onRefresh = appViewModel::refresh
                )
            }
            composable("notices") {
                ContentListScreen(
                    type = "notice",
                    items = items,
                    bookmarkIds = bookmarkIds,
                    onNavigate = { navController.navigate(it) },
                    onToggleBookmark = appViewModel::toggleBookmark
                )
            }
            composable("syllabus") {
                ContentListScreen(
                    type = "syllabus",
                    items = items,
                    bookmarkIds = bookmarkIds,
                    onNavigate = { navController.navigate(it) },
                    onToggleBookmark = appViewModel::toggleBookmark
                )
            }
            composable("routine") {
                ContentListScreen(
                    type = "routine",
                    items = items,
                    bookmarkIds = bookmarkIds,
                    onNavigate = { navController.navigate(it) },
                    onToggleBookmark = appViewModel::toggleBookmark
                )
            }
            composable("questions") {
                QuestionBankScreen(questions)
            }
            composable("result") {
                ResultScreen()
            }
            composable("gpa") {
                GpaScreen()
            }
            composable("bookmarks") {
                BookmarksScreen(
                    items = items,
                    bookmarkIds = bookmarkIds,
                    onNavigate = { navController.navigate(it) },
                    onToggleBookmark = appViewModel::toggleBookmark
                )
            }
            composable("sources") {
                SourcesScreen(items)
            }
            composable("settings") {
                SettingsScreen(
                    state = appViewModel.uiState,
                    onRefresh = appViewModel::refresh,
                    onResetCache = appViewModel::resetCache
                )
            }
            composable("detail/{itemId}") { entry ->
                val itemId = entry.arguments?.getString("itemId").orEmpty()
                DetailScreen(
                    item = items.firstOrNull { it.id == itemId },
                    bookmarked = itemId in bookmarkIds,
                    onToggleBookmark = { appViewModel.toggleBookmark(itemId) }
                )
            }
        }
    }
}
