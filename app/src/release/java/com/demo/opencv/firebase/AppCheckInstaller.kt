package com.demo.opencv.firebase

import android.content.Context
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.appcheck.FirebaseAppCheck
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory

/**
 * Release build-variant App Check installer using [PlayIntegrityAppCheckProviderFactory].
 */
object AppCheckInstaller {
    private const val TAG = "AppCheckInstaller"

    @JvmStatic
    fun install(context: Context) {
        try {
            FirebaseApp.initializeApp(context)
            val firebaseAppCheck = FirebaseAppCheck.getInstance()
            firebaseAppCheck.installAppCheckProviderFactory(
                PlayIntegrityAppCheckProviderFactory.getInstance()
            )
            Log.d(TAG, "Installed PlayIntegrityAppCheckProviderFactory for release build")
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to install PlayIntegrityAppCheckProviderFactory", t)
        }
    }
}
