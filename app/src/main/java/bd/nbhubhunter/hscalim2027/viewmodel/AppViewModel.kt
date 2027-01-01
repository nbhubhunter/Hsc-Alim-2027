package bd.nbhubhunter.hscalim2027.viewmodel

import android.app.Application
import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import bd.nbhubhunter.hscalim2027.data.AppRepository
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

data class AppUiState(
    val isOnline: Boolean = true,
    val isSyncing: Boolean = false,
    val lastSyncAt: Long = 0L,
    val messageBn: String = "Offline cache ready",
    val messageEn: String = "Offline cache ready",
    val isError: Boolean = false,
    val apkUrl: String = "",
    val maintenanceMode: Boolean = false
)

class AppViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = AppRepository(application)
    private val connectivity = application.getSystemService(Context.CONNECTIVITY_SERVICE)
        as ConnectivityManager

    val items = repository.items
    val questions = repository.questions
    val bookmarkIds = repository.bookmarkIds

    var uiState by mutableStateOf(AppUiState())
        private set

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            uiState = uiState.copy(isOnline = true)
            refresh()
        }

        override fun onLost(network: Network) {
            uiState = uiState.copy(
                isOnline = false,
                messageBn = "অফলাইন মোড; saved cache দেখানো হচ্ছে।",
                messageEn = "Offline mode; showing the saved cache."
            )
        }

        override fun onCapabilitiesChanged(network: Network, networkCapabilities: NetworkCapabilities) {
            uiState = uiState.copy(isOnline = hasInternet())
        }
    }

    init {
        viewModelScope.launch {
            repository.seedIfNeeded()
            val metadata = repository.getLastSync()
            uiState = uiState.copy(
                isOnline = hasInternet(),
                lastSyncAt = metadata?.lastSyncAt ?: 0L,
                messageBn = if (hasInternet()) "Online ready • tap refresh to sync" else "Offline mode • saved cache",
                messageEn = if (hasInternet()) "Online ready • tap refresh to sync" else "Offline mode • saved cache"
            )
            if (metadata?.lastSyncAt == 0L ||
                System.currentTimeMillis() - (metadata?.lastSyncAt ?: 0L) > DAY_MS
            ) {
                refresh()
            }
        }
        runCatching { connectivity.registerDefaultNetworkCallback(networkCallback) }
        viewModelScope.launch {
            while (true) {
                delay(SYNC_INTERVAL_MS)
                refresh()
            }
        }
    }

    fun refresh() {
        if (uiState.isSyncing) return
        if (!uiState.isOnline) {
            uiState = uiState.copy(
                isError = true,
                messageBn = "ইন্টারনেট নেই; saved cache ব্যবহার করা হচ্ছে।",
                messageEn = "No internet; using the saved cache."
            )
            return
        }
        viewModelScope.launch {
            uiState = uiState.copy(isSyncing = true, isError = false)
            val result = repository.refresh()
            uiState = uiState.copy(
                isSyncing = false,
                isOnline = true,
                lastSyncAt = if (result.success) result.syncedAt else uiState.lastSyncAt,
                messageBn = result.messageBn,
                messageEn = result.messageEn,
                isError = !result.success,
                apkUrl = result.apkUrl.ifBlank { uiState.apkUrl },
                maintenanceMode = result.maintenanceMode
            )
        }
    }

    fun toggleBookmark(itemId: String) {
        viewModelScope.launch { repository.toggleBookmark(itemId) }
    }

    fun resetCache() {
        viewModelScope.launch {
            repository.resetCache()
            uiState = uiState.copy(
                messageBn = "Cache reset করা হয়েছে; উপলব্ধ bundled content restore হয়েছে।",
                messageEn = "Cache reset; bundled content restored when available.",
                isError = false
            )
        }
    }

    private fun hasInternet(): Boolean {
        val network = connectivity.activeNetwork ?: return false
        val capabilities = connectivity.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    override fun onCleared() {
        runCatching { connectivity.unregisterNetworkCallback(networkCallback) }
        super.onCleared()
    }

    private companion object {
        const val DAY_MS = 24L * 60L * 60L * 1000L
        const val SYNC_INTERVAL_MS = 15L * 60L * 1000L
    }
}
