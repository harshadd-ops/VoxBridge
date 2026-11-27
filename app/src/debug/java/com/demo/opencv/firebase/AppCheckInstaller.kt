package com.demo.opencv.firebase

import android.content.Context
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.appcheck.FirebaseAppCheck
import com.google.firebase.appcheck.debug.DebugAppCheckProviderFactory

/**
 * Debug build-variant App Check installer using [DebugAppCheckProviderFactory].
 * Kept strictly in `src/debug` so `:app:assembleRelease` compiles without debug provider references.
 */
object AppCheckInstaller {
    private const val TAG = "AppCheckInstaller"

    @JvmStatic
    fun install(context: Context) {
        try {
            FirebaseApp.initializeApp(context)
            val firebaseAppCheck = FirebaseAppCheck.getInstance()
            firebaseAppCheck.installAppCheckProviderFactory(
                DebugAppCheckProviderFactory.getInstance()
            )
            Log.d(TAG, "Installed DebugAppCheckProviderFactory for debug build")
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to install DebugAppCheckProviderFactory", t)
        }
    }
}
