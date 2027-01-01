package bd.nbhubhunter.hscalim2027

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.enableEdgeToEdge
import androidx.activity.compose.setContent
import bd.nbhubhunter.hscalim2027.ui.HscAlimTheme
import bd.nbhubhunter.hscalim2027.ui.LiquidGlassBackground
import bd.nbhubhunter.hscalim2027.ui.HscAlimApp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            HscAlimTheme {
                LiquidGlassBackground {
                    HscAlimApp()
                }
            }
        }
    }
}
