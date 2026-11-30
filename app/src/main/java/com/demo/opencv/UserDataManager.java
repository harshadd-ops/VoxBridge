package com.demo.opencv;

import android.app.Application;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Log;

import androidx.datastore.preferences.core.MutablePreferences;
import androidx.datastore.preferences.core.Preferences;
import androidx.datastore.preferences.core.PreferencesKeys;
import androidx.datastore.preferences.rxjava2.RxPreferenceDataStoreBuilder;
import androidx.datastore.rxjava2.RxDataStore;

import com.demo.opencv.firebase.AppCheckInstaller;
import com.demo.opencv.metrics.TypingTest;
import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.FirebaseFirestoreSettings;
import com.google.firebase.firestore.PersistentCacheSettings;
import com.google.firebase.remoteconfig.FirebaseRemoteConfig;
import com.google.firebase.remoteconfig.FirebaseRemoteConfigSettings;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import io.reactivex.Flowable;
import io.reactivex.Single;

public class UserDataManager extends Application {
    public static final String PREFS_VOXBRIDGE = "voxbridge_prefs";
    public static final String KEY_ROOM_CODE = "room_code";
    private static final String ROOM_CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int ROOM_CODE_LENGTH = 6;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    RxDataStore<androidx.datastore.preferences.core.Preferences> dataStore;
    Map<String, String> defaultSettings = new HashMap<>();
    Context mContext;
    // Values
    private String textEntryContext = ""; // the conversation context from text-entry mode
    private int lightingThreshold = 0; // lighting threshold
    private int textEntryMode = 2;
    private int calibrationState = -1; // -1 = idle
    public final int calibrationTemplateNum = 6;
    private int sensitivity = 20;
    private String language = "English";
    private String roomCode = "";

    private Bitmap[] leftCalibrationData;
    private Bitmap[] rightCalibrationData;
    String[] leftEyeFileNames = {"left_straight", "left_left", "left_right", "left_up", "left_left_up", "left_right_up"};
    String[] rightEyeFileNames = {"right_straight", "right_left", "right_right", "right_up", "right_left_up", "right_right_up"};
    private final String[] reference = {"Straight", "Left", "Right", "Up", "Down", "Closed", "Left Up", "Right Up"};

    @Override
    public void onCreate() { // initialize the shared preferences and Firebase Core Spine
        super.onCreate();
        mContext = this;
        dataStore = new RxPreferenceDataStoreBuilder(this, "settings").build();

        // set up default settings
        defaultSettings.put("Language", "English");
        defaultSettings.put("LightingThreshold", "0");
        defaultSettings.put("TextEntryMode", "2");
        defaultSettings.put("Sensitivity", "20");

        initRoomCode(this);
        initFirebaseSpine(this);

        TypingTest.attach(this);
    }

    private void initRoomCode(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_VOXBRIDGE, Context.MODE_PRIVATE);
            String saved = prefs.getString(KEY_ROOM_CODE, null);
            if (!isValidRoomCode(saved)) {
                saved = generateRoomCode();
                prefs.edit().putString(KEY_ROOM_CODE, saved).apply();
            }
            this.roomCode = saved;
        } catch (Throwable t) {
            if (!isValidRoomCode(this.roomCode)) {
                this.roomCode = generateRoomCode();
            }
            Log.w("UserDataManager", "Fallback to in-memory roomCode", t);
        }
    }

    private void initFirebaseSpine(Context context) {
        try {
            FirebaseApp.initializeApp(context);
            AppCheckInstaller.install(context);

            FirebaseFirestore firestore = FirebaseFirestore.getInstance();
            FirebaseFirestoreSettings firestoreSettings = new FirebaseFirestoreSettings.Builder(firestore.getFirestoreSettings())
                    .setLocalCacheSettings(PersistentCacheSettings.newBuilder().build())
                    .build();
            firestore.setFirestoreSettings(firestoreSettings);

            FirebaseRemoteConfig remoteConfig = FirebaseRemoteConfig.getInstance();
            FirebaseRemoteConfigSettings configSettings = new FirebaseRemoteConfigSettings.Builder()
                    .setMinimumFetchIntervalInSeconds(3600L)
                    .build();
            remoteConfig.setConfigSettingsAsync(configSettings);
            remoteConfig.setDefaultsAsync(buildRemoteConfigDefaults());
            remoteConfig.fetchAndActivate();

            FirebaseAuth.getInstance().signInAnonymously();
        } catch (Throwable t) {
            Log.w("UserDataManager", "Firebase initialization deferred or unavailable in test environment", t);
        }
    }

    public static Map<String, Object> buildRemoteConfigDefaults() {
        Map<String, Object> defaults = new HashMap<>();
        defaults.put("active_cloud_model", "gemini-3.8-flash");
        defaults.put("fallback_cloud_model", "gemini-3.5-flash-lite");
        defaults.put("reasoning_cloud_model", "gemini-4-hydrogen");
        defaults.put("tts_cloud_model", "gemini-3.8-flash-tts");
        defaults.put("confidence_threshold", 0.78);
        defaults.put("confidence_escalation_tau", 0.78);
        defaults.put("force_on_device_only", false);
        return defaults;
    }

    public static String generateRoomCode() {
        StringBuilder sb = new StringBuilder(ROOM_CODE_LENGTH);
        for (int i = 0; i < ROOM_CODE_LENGTH; i++) {
            int idx = SECURE_RANDOM.nextInt(ROOM_CODE_ALPHABET.length());
            sb.append(ROOM_CODE_ALPHABET.charAt(idx));
        }
        return sb.toString();
    }

    public static boolean isValidRoomCode(String candidate) {
        if (candidate == null || candidate.length() != ROOM_CODE_LENGTH) {
            return false;
        }
        for (int i = 0; i < candidate.length(); i++) {
            char c = candidate.charAt(i);
            boolean isUpperAlpha = (c >= 'A' && c <= 'Z');
            boolean isDigit = (c >= '0' && c <= '9');
            if (!isUpperAlpha && !isDigit) {
                return false;
            }
        }
        return true;
    }

    public String getRoomCode() {
        if (!isValidRoomCode(this.roomCode)) {
            if (mContext != null) {
                initRoomCode(mContext);
            } else {
                this.roomCode = generateRoomCode();
            }
        }
        return this.roomCode;
    }

    public void setRoomCode(String newRoomCode) {
        if (newRoomCode == null) return;
        String normalized = newRoomCode.trim().toUpperCase(Locale.ROOT);
        if (!isValidRoomCode(normalized)) return;
        this.roomCode = normalized;
        if (mContext != null) {
            try {
                SharedPreferences prefs = mContext.getSharedPreferences(PREFS_VOXBRIDGE, Context.MODE_PRIVATE);
                prefs.edit().putString(KEY_ROOM_CODE, normalized).apply();
            } catch (Throwable ignored) {
            }
        }
    }

    private int parseIntOrDefault(String value, int defaultValue) {
        if (value == null) return defaultValue;
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    public void getSettings() {
        // get string values
        language = getString("Language");
        // Hindi used to be typed in Devanagari; it is now Hinglish, Hindi in English letters
        if ("Hindi".equals(language)) setLanguage("Hinglish");
        else if (!"Hinglish".equals(language)) language = "English"; // a saved language that is no longer offered
        lightingThreshold = parseIntOrDefault(getString("LightingThreshold"), 0);
        textEntryMode = parseIntOrDefault(getString("TextEntryMode"), 2);
        sensitivity = parseIntOrDefault(getString("Sensitivity"), 20);

        // get calibration files
        if (getCalibrationFiles(mContext, leftEyeFileNames) != null) {
            leftCalibrationData = getCalibrationFiles(mContext, leftEyeFileNames);
        } else {
            leftCalibrationData = new Bitmap[6];
        }
        if (getCalibrationFiles(mContext, rightEyeFileNames) != null) {
            rightCalibrationData = getCalibrationFiles(mContext, rightEyeFileNames);
        } else {
            rightCalibrationData = new Bitmap[6];
        }
    }

    public String getString(String name) { // read
        try {
            Preferences.Key<String> preference = PreferencesKeys.stringKey(name);
            Flowable<String> flowable = dataStore.data().map(prefs -> {
                if (prefs.get(preference) != null) { // data found
                    return prefs.get(preference);
                } else { // data not found, set to default
                    String defaultValue = defaultSettings.get(name);
                    Log.d("UserSettings", "Data not found for " + name + ", setting default value to " + defaultValue);
                    setString(name, defaultValue); // init data store
                    return defaultValue != null ? defaultValue : "";
                }
            });
            String result = flowable.firstElement().blockingGet();
            if (result != null) {
                Log.d("UserSettings", "Value of " + name + " is " + result);
                return result;
            }
        } catch (Exception e) {
            Log.e("UserSettings", "Error reading " + name + ", using default", e);
        }
        String fallback = defaultSettings.get(name);
        return fallback != null ? fallback : "";
    }

    public void setString(String name, String value) { // write
        if (dataStore == null) return;
        Preferences.Key<String> preference = PreferencesKeys.stringKey(name); // get the key first
        dataStore.updateDataAsync(prefsIn -> { // update the result
            MutablePreferences mutablePreferences = prefsIn.toMutablePreferences();
            String currentString = prefsIn.get(preference);
            Log.d("UserSettings", "Changed " + name + " from " + currentString + " to " + value);
            mutablePreferences.set(preference, value);
            return Single.just(mutablePreferences);
        });
    }

    public void storeCalibrationFiles(Context context, String[] fileNames, Bitmap[] bitmaps) {
        File directory = context.getFilesDir();
        for (int i = 0; i < fileNames.length; i++) {
            File file = new File(directory, fileNames[i]);
            try {
                FileOutputStream fos = new FileOutputStream(file);
                bitmaps[i].compress(Bitmap.CompressFormat.PNG, 100, fos);
                fos.flush();
                fos.close();
            } catch (IOException e) {
                e.printStackTrace();
                return;
            }
        }
    }

    public boolean checkCalibrationFiles() { // check validity of calibration files
        if (leftCalibrationData == null || rightCalibrationData == null) return false;
        if (leftCalibrationData.length != calibrationTemplateNum || rightCalibrationData.length != calibrationTemplateNum) return false;
        else {
            for (int i = 0; i < calibrationTemplateNum; i++) {
                if (leftCalibrationData[i] == null || rightCalibrationData[i] == null) return false;
            }
        }
        return true;
    }

    public void storeCalibrationFile(Context context, String fileName, Bitmap bitmap) {
        File directory = context.getFilesDir();
        File file = new File(directory, fileName);
        try {
            FileOutputStream fos = new FileOutputStream(file);
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, fos);
            fos.flush();
            fos.close();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public Bitmap[] getCalibrationFiles(Context context, String[] fileNames) {

        BitmapFactory.Options options = new BitmapFactory.Options();
        Bitmap[] bitmaps = new Bitmap[fileNames.length];
        File internalStorageDir = context.getFilesDir();
        String internalStoragePath = internalStorageDir.getAbsolutePath();

        options.inPreferredConfig = Bitmap.Config.ARGB_8888;

        for (int i = 0; i < fileNames.length; i++) {
            String imagePath = internalStoragePath + File.separator + fileNames[i];
            File file = new File(imagePath);
            if (file.exists()) { // the file exists
                bitmaps[i] = BitmapFactory.decodeFile(file.getAbsolutePath(), options);
            } else { // some or all calibration data are missing
                return null;
            }
        }
        return bitmaps;
    }

    public String gazeIndexToString(int index) {
        if (reference == null || index < 0 || index >= reference.length) {
            return "Unknown (" + index + ")";
        }
        return reference[index];
    }

    // Getter and Setter
    public String getLanguage() {return language; }
    public void setLanguage(String language) {
        this.language = language;
        setString("Language", language);
    }

    public int getCalibrationState() {
        return calibrationState;
    }

    public void setCalibrationState(int calibrationState) {
        this.calibrationState = calibrationState;
    }

    public String getTextEntryContext() {
        return textEntryContext;
    }
    public void setTextEntryContext(String textEntryContext) {
        this.textEntryContext = textEntryContext;
    }

    public int getLightingThreshold() {
        return lightingThreshold;
    }
    public void setLightingThreshold(int lightingThreshold) {
        this.lightingThreshold = lightingThreshold;
        setString("LightingThreshold", Integer.toString(lightingThreshold));
    }

    public int getTextEntryMode() {
        return textEntryMode;
    }
    public void setTextEntryMode(int textEntryMode) {
        this.textEntryMode = textEntryMode;
        setString("TextEntryMode", Integer.toString(textEntryMode));
    }

    public int getSensitivity() {
        return sensitivity;
    }
    public void setSensitivity(int sensitivity) {
        this.sensitivity = sensitivity;
        setString("Sensitivity", Integer.toString(sensitivity));
    }

    public Bitmap[] getLeftCalibrationData() {
        return leftCalibrationData;
    }
    public void setLeftCalibrationData(Bitmap leftCalibrationData, int index) {
        if (this.leftCalibrationData == null || index < 0 || index >= this.leftCalibrationData.length) return;
        this.leftCalibrationData[index] = leftCalibrationData;
        if (leftEyeFileNames != null && index < leftEyeFileNames.length && leftCalibrationData != null && mContext != null) {
            storeCalibrationFile(mContext, leftEyeFileNames[index], leftCalibrationData);
        }
    }

    public Bitmap[] getRightCalibrationData() {
        return rightCalibrationData;
    }

    public void setRightCalibrationData(Bitmap rightCalibrationData, int index) {
        if (this.rightCalibrationData == null || index < 0 || index >= this.rightCalibrationData.length) return;
        this.rightCalibrationData[index] = rightCalibrationData;
        if (rightEyeFileNames != null && index < rightEyeFileNames.length && rightCalibrationData != null && mContext != null) {
            storeCalibrationFile(mContext, rightEyeFileNames[index], rightCalibrationData);
        }
    }
}
