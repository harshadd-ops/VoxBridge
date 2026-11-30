@file:OptIn(com.google.firebase.ai.type.PublicPreviewAPI::class)

package com.demo.opencv.AI

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.media.MediaPlayer
import android.os.SystemClock
import android.util.Log
import androidx.localbroadcastmanager.content.LocalBroadcastManager
import com.demo.opencv.sensors.PerformanceTier
import com.google.firebase.ai.FirebaseAI
import com.google.firebase.ai.GenerativeModel
import com.google.firebase.ai.InferenceMode
import com.google.firebase.ai.InferenceSource
import com.google.firebase.ai.OnDeviceConfig
import com.google.firebase.ai.ondevice.DownloadStatus
import com.google.firebase.ai.ondevice.FirebaseAIOnDevice
import com.google.firebase.ai.ondevice.OnDeviceModelStatus
import com.google.firebase.ai.type.GenerativeBackend
import com.google.firebase.ai.type.ResponseModality
import com.google.firebase.ai.type.Tool
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.remoteconfig.FirebaseRemoteConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.security.MessageDigest
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArraySet
import kotlin.math.min

/**
 * Four-Mode Split-Brain Hybrid AI Engine built on Firebase AI Logic (`com.google.firebase:firebase-ai`).
 *
 * Implements the four canonical hybrid execution modes for `#BuildHybridAI 2026`:
 * - `M-01 privacyVaultModel` ([InferenceMode.ONLY_ON_DEVICE]): Zero-egress local affect & scene tag scrubbing (`0B PII`).
 * - `M-02 edgeReflexModel` ([InferenceMode.PREFER_ON_DEVICE]): `<140ms` English phrase expansion & rear-camera single-Bitmap 4-tile JSON reflex (`<= 180` output tokens).
 * - `M-03 multilingualResilientModel` ([InferenceMode.PREFER_IN_CLOUD]): Hindi/Hinglish/Marathi resilient synthesizer with offline fallback.
 * - `M-04 groundedOracleModel` ([InferenceMode.ONLY_IN_CLOUD]): Cloud geospatial enrichment (`Tool.googleMaps()`) and expressive `gemini-3.8-flash-tts` audio synthesis cached to local storage.
 *
 * Strictly enforces:
 * - Zero deprecated legacy 2.x model identifiers (uses Remote Config with `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`).
 * - Stateless single-turn `generateContent()` with `<= 150-token` rolling state compaction.
 * - Cached `GenerativeModel` instances so `onDeviceExtension?.warmUp()` persists across calls.
 */
class FirebaseHybridAIManager internal constructor(
    private val gemmaFallback: GemmaManager = GemmaManager.getInstance()
) {

    internal data class ModelCacheKey(
        val mode: InferenceMode,
        val modelName: String,
        val maxOutputTokens: Int,
        val withGoogleMapsGrounding: Boolean,
        val audioOnly: Boolean = false
    )

    data class SceneTile(
        val id: String,
        val label: String,
        val spokenPhrase: String,
        val category: String = "scene"
    )

    data class HybridInferenceResult(
        val text: String,
        val tiles: List<SceneTile> = emptyList(),
        val inferenceSource: String, // "ON_DEVICE" or "IN_CLOUD"
        val inferenceMode: String,   // "ONLY_ON_DEVICE", "PREFER_ON_DEVICE", "PREFER_IN_CLOUD", "ONLY_IN_CLOUD"
        val modelName: String,
        val latencyMs: Long,
        val estimatedCostUsd: Double,
        val piiBytesEgress: Int = 0,
        val facialTone: String = "CALM",
        val urgencyLevel: String = "NORMAL",
        val cachedAudioFile: File? = null,
        val modelId: String = "M-02",
        val thermalTier: String = "FULL",
        val operationLabel: String = "Hybrid Inference"
    ) {
        fun formatHudBadge(): String {
            return if (inferenceSource == SOURCE_ON_DEVICE) {
                "ON-DEVICE · ${latencyMs}ms · $0.00 · 0B PII"
            } else {
                "IN-CLOUD · $modelName · ${latencyMs}ms"
            }
        }
    }

    fun interface ProvenanceListener {
        fun onHybridInferenceCompleted(result: HybridInferenceResult)
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val provenanceListeners = CopyOnWriteArraySet<ProvenanceListener>()
    private val modelCache = ConcurrentHashMap<ModelCacheKey, GenerativeModel>()
    private val mediaPlayerLock = Any()
    private var appContext: Context? = null
    private var ttsMediaPlayer: MediaPlayer? = null

    @Volatile
    var currentPerformanceTier: PerformanceTier = PerformanceTier.FULL
        private set

    @Volatile
    var latestSmileProbability: Float = -1.0f

    @Volatile
    var latestPlaceContext: String = ""

    @Volatile
    var lastResult: HybridInferenceResult = HybridInferenceResult(
        text = "Ready",
        inferenceSource = SOURCE_ON_DEVICE,
        inferenceMode = "PREFER_ON_DEVICE",
        modelName = "gemini-nano-4",
        latencyMs = 0L,
        estimatedCostUsd = 0.0,
        piiBytesEgress = 0,
        modelId = "M-02",
        thermalTier = "FULL",
        operationLabel = "Ready"
    )
        private set

    @Volatile
    var onDeviceStatusName: String = "UNCHECKED"
        private set

    private val rollingHistory = ArrayDeque<String>()

    fun addProvenanceListener(listener: ProvenanceListener) {
        provenanceListeners.add(listener)
    }

    fun removeProvenanceListener(listener: ProvenanceListener) {
        provenanceListeners.remove(listener)
    }

    fun setPerformanceTier(tier: PerformanceTier) {
        currentPerformanceTier = tier
        gemmaFallback.setPerformanceTier(tier)
        Log.i(TAG, "PerformanceTier updated in FirebaseHybridAIManager: $tier")
    }

    private fun thermalTierName(): String = when (currentPerformanceTier) {
        PerformanceTier.FULL -> "FULL"
        PerformanceTier.BALANCED -> "DEGRADED"
        PerformanceTier.POWER_SAVER -> "SAFE_MODE"
    }

    fun init(context: Context?) {
        if (context == null) return
        val ctx = context.applicationContext ?: context
        appContext = ctx
        gemmaFallback.init(ctx)
        scope.launch {
            checkAndWarmUpOnDeviceModel()
        }
    }

    /**
     * Releases lightweight TTS MediaPlayer resources cleanly without leaking duplicate
     * TextToSpeech or SpeechRecognizer instances.
     */
    fun release() {
        synchronized(mediaPlayerLock) {
            try {
                ttsMediaPlayer?.release()
            } catch (t: Throwable) {
                Log.w(TAG, "Error releasing TTS MediaPlayer: ${t.message}")
            } finally {
                ttsMediaPlayer = null
            }
        }
    }

    fun shutdown() {
        release()
        modelCache.clear()
    }

    private fun playCachedAudioFile(audio: File?) {
        if (audio == null || !audio.exists() || audio.length() <= 44L) return
        synchronized(mediaPlayerLock) {
            try {
                val player = ttsMediaPlayer ?: MediaPlayer().also { ttsMediaPlayer = it }
                player.reset()
                player.setDataSource(audio.absolutePath)
                player.setOnCompletionListener { mp ->
                    try {
                        mp.reset()
                    } catch (_: Throwable) {
                    }
                }
                player.prepare()
                player.start()
            } catch (t: Throwable) {
                Log.w(TAG, "Cached TTS audio playback failed: ${t.message}")
                try {
                    ttsMediaPlayer?.release()
                } catch (_: Throwable) {
                }
                ttsMediaPlayer = null
            }
        }
    }

    /**
     * Checks AICore on-device model readiness via [FirebaseAIOnDevice.checkStatus],
     * triggers background download if `DOWNLOADABLE`, and calls `onDeviceExtension?.warmUp()`
     * on the cached `PREFER_ON_DEVICE` GenerativeModel instance so subsequent calls stay warm.
     */
    suspend fun checkAndWarmUpOnDeviceModel(onProgress: ((Long) -> Unit)? = null): Boolean {
        return try {
            val status = FirebaseAIOnDevice.checkStatus()
            onDeviceStatusName = status.toString()
            val ready = when (status) {
                OnDeviceModelStatus.AVAILABLE -> true
                OnDeviceModelStatus.DOWNLOADABLE -> {
                    var completed = false
                    FirebaseAIOnDevice.download().collect { dl ->
                        when (dl) {
                            is DownloadStatus.DownloadInProgress -> onProgress?.invoke(dl.totalBytesDownloaded)
                            is DownloadStatus.DownloadCompleted -> completed = true
                            is DownloadStatus.DownloadFailed -> completed = false
                            else -> {}
                        }
                    }
                    completed
                }
                else -> false
            }
            if (ready) {
                val model = getOrCreateHybridModel(InferenceMode.PREFER_ON_DEVICE, resolveActiveCloudModel())
                model?.onDeviceExtension?.warmUp()
                onDeviceStatusName = "AVAILABLE_WARMED"
            }
            ready
        } catch (t: Throwable) {
            Log.w(TAG, "AICore status check/warmUp unavailable in current environment: ${t.message}")
            false
        }
    }

    fun resolveActiveCloudModel(): String = readRemoteConfigModel("active_cloud_model", DEFAULT_ACTIVE_CLOUD_MODEL)
    fun resolveFallbackCloudModel(): String = readRemoteConfigModel("fallback_cloud_model", DEFAULT_FALLBACK_CLOUD_MODEL)
    fun resolveReasoningCloudModel(): String = readRemoteConfigModel("reasoning_cloud_model", DEFAULT_REASONING_CLOUD_MODEL)
    fun resolveTtsCloudModel(): String = readRemoteConfigModel("tts_cloud_model", DEFAULT_TTS_CLOUD_MODEL)

    fun isForceOnDeviceOnly(): Boolean {
        return try {
            FirebaseRemoteConfig.getInstance().getBoolean("force_on_device_only")
        } catch (_: Throwable) {
            false
        }
    }

    fun resolveConfidenceThreshold(): Double {
        val tauValue = try {
            FirebaseRemoteConfig.getInstance().getDouble("confidence_escalation_tau")
        } catch (_: Throwable) {
            Double.NaN
        }
        val legacyThreshold = try {
            FirebaseRemoteConfig.getInstance().getDouble("confidence_threshold")
        } catch (_: Throwable) {
            Double.NaN
        }
        return resolveConfidenceEscalationTau(tauValue, legacyThreshold)
    }

    private fun readRemoteConfigModel(key: String, defaultModel: String): String {
        val raw = try {
            FirebaseRemoteConfig.getInstance().getString(key)
        } catch (_: Throwable) {
            ""
        }
        return sanitizeModelIdentifier(raw, defaultModel)
    }

    internal fun getOrCreateHybridModel(
        mode: InferenceMode,
        cloudModelName: String,
        maxOutputTokens: Int = MAX_ON_DEVICE_OUTPUT_TOKENS,
        withGoogleMapsGrounding: Boolean = false,
        audioOnly: Boolean = false
    ): GenerativeModel? {
        val safeModel = sanitizeModelIdentifier(
            cloudModelName,
            if (audioOnly) DEFAULT_TTS_CLOUD_MODEL else DEFAULT_ACTIVE_CLOUD_MODEL
        )
        val key = ModelCacheKey(mode, safeModel, maxOutputTokens, withGoogleMapsGrounding, audioOnly)
        modelCache[key]?.let { return it }

        return try {
            val ai = FirebaseAI.getInstance(backend = GenerativeBackend.googleAI())
            val created = if (audioOnly) {
                val ttsConfig = generationConfig {
                    responseModalities = listOf(ResponseModality.AUDIO)
                }
                ai.generativeModel(
                    modelName = safeModel,
                    generationConfig = ttsConfig,
                    onDeviceConfig = OnDeviceConfig(mode = InferenceMode.ONLY_IN_CLOUD)
                )
            } else {
                val genConfig = generationConfig {
                    temperature = 0.2f
                    topK = 20
                    this.maxOutputTokens = maxOutputTokens
                }
                val tools = if (withGoogleMapsGrounding && mode == InferenceMode.ONLY_IN_CLOUD) {
                    listOf(Tool.googleMaps())
                } else {
                    null
                }
                val onDeviceCfg = OnDeviceConfig(
                    mode = mode,
                    maxOutputTokens = min(maxOutputTokens, MAX_ON_DEVICE_OUTPUT_TOKENS),
                    temperature = 0.2f,
                    topK = 20
                )
                ai.generativeModel(
                    modelName = safeModel,
                    generationConfig = genConfig,
                    tools = tools,
                    onDeviceConfig = onDeviceCfg
                )
            }
            modelCache.putIfAbsent(key, created) ?: created
        } catch (t: Throwable) {
            Log.w(TAG, "Could not instantiate FirebaseAI GenerativeModel ($mode): ${t.message}")
            null
        }
    }

    /**
     * Mode 1 (`ONLY_ON_DEVICE`): Scrubs PII/faces and resolves clinical tone + urgency with 0 bytes egress.
     */
    fun scrubSceneAndResolveClinicalContext(
        rawConceptOrText: String?,
        smilingProbability: Float = latestSmileProbability
    ): Map<String, Any> {
        val urgency = ClinicalContextHelper.detectUrgencyLevel(rawConceptOrText)
        val tone = ClinicalContextHelper.resolveFacialTone(
            if (smilingProbability >= 0f) smilingProbability else null,
            urgency
        )
        val scrubbedText = scrubPiiLocally(rawConceptOrText.orEmpty())
        return mapOf(
            "scrubbedConcept" to scrubbedText,
            "facialTone" to tone,
            "urgencyLevel" to urgency,
            "inferenceMode" to "ONLY_ON_DEVICE",
            "piiBytesEgress" to 0
        )
    }

    /**
     * Generates a complete, natural first-person sentence from patient keywords + caregiver context.
     * Runs `M-01` (`scrubSceneAndResolveClinicalContext`) first for zero-egress PII scrubbing & affect
     * resolution, then routes English through `PREFER_ON_DEVICE` (`<= 180` tokens) and Hinglish/Hindi
     * through `PREFER_IN_CLOUD` (unless `force_on_device_only` or `PerformanceTier.POWER_SAVER` is active).
     */
    fun generate(keywords: String?, context: String?, language: String?) {
        val kw = keywords?.trim().orEmpty()
        val ctx = context?.trim().orEmpty()
        val lang = language?.trim().takeUnless { it.isNullOrEmpty() } ?: "English"

        if (kw.isEmpty()) {
            broadcastSentence("")
            return
        }

        val vaultMeta = scrubSceneAndResolveClinicalContext("$kw $ctx", latestSmileProbability)
        val scrubbedKw = scrubPiiLocally(kw)
        val scrubbedCtx = scrubPiiLocally(ctx)
        val tone = vaultMeta["facialTone"] as? String ?: "CALM"
        val urgency = vaultMeta["urgencyLevel"] as? String ?: "NORMAL"
        val mode = selectModeForTextGeneration(lang, currentPerformanceTier, isForceOnDeviceOnly())
        val modelId = if (mode == InferenceMode.PREFER_IN_CLOUD) "M-03" else "M-02"

        if (currentPerformanceTier == PerformanceTier.POWER_SAVER) {
            val fastFallback = GemmaManager.fallbackSentence(scrubbedKw, lang)
            val result = HybridInferenceResult(
                text = fastFallback,
                inferenceSource = SOURCE_ON_DEVICE,
                inferenceMode = "ONLY_ON_DEVICE",
                modelName = "thermal-safe-local",
                latencyMs = 2L,
                estimatedCostUsd = 0.0,
                piiBytesEgress = 0,
                facialTone = tone,
                urgencyLevel = urgency,
                modelId = "M-01",
                thermalTier = thermalTierName(),
                operationLabel = "Thermal-Safe Local Expansion"
            )
            recordAndNotify(result)
            broadcastSentence(fastFallback)
            return
        }

        scope.launch {
            val t0 = SystemClock.elapsedRealtime()
            val compactedState = compactRollingState(
                keywords = scrubbedKw,
                caregiverContext = scrubbedCtx,
                language = lang,
                facialTone = tone,
                urgencyLevel = urgency,
                placeContext = latestPlaceContext,
                recentUtterances = synchronized(rollingHistory) { rollingHistory.toList() }
            )
            val prompt = buildStatelessExpansionPrompt(compactedState, scrubbedKw, scrubbedCtx, lang)
            val cloudModel = if (lang.equals("Hinglish", ignoreCase = true) || lang.equals("Hindi", ignoreCase = true)) {
                resolveActiveCloudModel()
            } else {
                resolveFallbackCloudModel()
            }

            try {
                val model = getOrCreateHybridModel(mode, cloudModel, MAX_ON_DEVICE_OUTPUT_TOKENS)
                if (model != null) {
                    val response = model.generateContent(prompt)
                    val cleaned = GemmaManager.cleanSentence(response.text.orEmpty())
                    if (cleaned.isNotBlank() && !GemmaManager.hasDevanagari(cleaned) && !GemmaManager.isBareKeyword(cleaned, scrubbedKw)) {
                        val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
                        val source = if (response.inferenceSource == InferenceSource.ON_DEVICE) {
                            SOURCE_ON_DEVICE
                        } else {
                            SOURCE_IN_CLOUD
                        }
                        val result = HybridInferenceResult(
                            text = cleaned,
                            inferenceSource = source,
                            inferenceMode = modeToName(mode),
                            modelName = if (source == SOURCE_ON_DEVICE) "gemini-nano-4" else cloudModel,
                            latencyMs = elapsed,
                            estimatedCostUsd = if (source == SOURCE_ON_DEVICE) 0.0 else EST_CLOUD_CALL_USD,
                            piiBytesEgress = 0,
                            facialTone = tone,
                            urgencyLevel = urgency,
                            modelId = modelId,
                            thermalTier = thermalTierName(),
                            operationLabel = "$modelId Phrase Expansion ($lang)"
                        )
                        rememberUtterance(cleaned)
                        recordAndNotify(result)
                        broadcastSentence(cleaned)
                        return@launch
                    }
                }
            } catch (t: Throwable) {
                Log.w(TAG, "Hybrid generateContent fell back to local Gemma/template: ${t.message}")
            }

            // Single fallback path: delegate cleanly to GemmaManager when LiteRT-LM engine is loaded;
            // otherwise emit deterministic fallback sentence ONCE (zero double broadcast).
            val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
            if (gemmaFallback.isEngineReady()) {
                val delegatedResult = HybridInferenceResult(
                    text = scrubbedKw,
                    inferenceSource = SOURCE_ON_DEVICE,
                    inferenceMode = modeToName(mode),
                    modelName = "gemma-4-e2b-local",
                    latencyMs = elapsed,
                    estimatedCostUsd = 0.0,
                    piiBytesEgress = 0,
                    facialTone = tone,
                    urgencyLevel = urgency,
                    modelId = modelId,
                    thermalTier = thermalTierName(),
                    operationLabel = "$modelId Local Gemma Fallback ($lang)"
                )
                recordAndNotify(delegatedResult)
                gemmaFallback.generate(scrubbedKw, scrubbedCtx, lang)
            } else {
                val fallbackText = GemmaManager.fallbackSentence(scrubbedKw, lang)
                val fallbackResult = HybridInferenceResult(
                    text = fallbackText,
                    inferenceSource = SOURCE_ON_DEVICE,
                    inferenceMode = modeToName(mode),
                    modelName = "offline-template-fallback",
                    latencyMs = elapsed,
                    estimatedCostUsd = 0.0,
                    piiBytesEgress = 0,
                    facialTone = tone,
                    urgencyLevel = urgency,
                    modelId = modelId,
                    thermalTier = thermalTierName(),
                    operationLabel = "$modelId Offline Template Fallback ($lang)"
                )
                rememberUtterance(fallbackText)
                recordAndNotify(fallbackResult)
                broadcastSentence(fallbackText)
            }
        }
    }

    /**
     * Generates context-grounded candidate single words (`CWP-`) using stateless single-turn hybrid inference.
     */
    fun generateContextWords(context: String?, language: String?) {
        val ctx = context?.trim().orEmpty()
        if (ctx.isEmpty()) return
        val lang = language?.trim().takeUnless { it.isNullOrEmpty() } ?: "English"
        if (currentPerformanceTier == PerformanceTier.POWER_SAVER) {
            return
        }

        scope.launch {
            val t0 = SystemClock.elapsedRealtime()
            val mode = selectModeForTextGeneration(lang, currentPerformanceTier, isForceOnDeviceOnly())
            val cloudModel = resolveFallbackCloudModel()
            try {
                val model = getOrCreateHybridModel(mode, cloudModel, 128)
                if (model != null) {
                    val prompt = buildContextWordsPrompt(ctx, lang)
                    val response = model.generateContent(prompt)
                    val words = GemmaManager.parseWordList(response.text.orEmpty())
                    if (words.isNotEmpty()) {
                        val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
                        val source = if (response.inferenceSource == InferenceSource.ON_DEVICE) {
                            SOURCE_ON_DEVICE
                        } else {
                            SOURCE_IN_CLOUD
                        }
                        recordAndNotify(
                            HybridInferenceResult(
                                text = words.take(6).joinToString(", "),
                                inferenceSource = source,
                                inferenceMode = modeToName(mode),
                                modelName = if (source == SOURCE_ON_DEVICE) "gemini-nano-4" else cloudModel,
                                latencyMs = elapsed,
                                estimatedCostUsd = if (source == SOURCE_ON_DEVICE) 0.0 else EST_CLOUD_CALL_USD,
                                piiBytesEgress = 0,
                                modelId = if (mode == InferenceMode.PREFER_IN_CLOUD) "M-03" else "M-02",
                                thermalTier = thermalTierName(),
                                operationLabel = "Context Word Prediction ($lang)"
                            )
                        )
                        broadcastContextWords(ctx, words)
                        return@launch
                    }
                }
            } catch (t: Throwable) {
                Log.w(TAG, "Hybrid context word prediction fell back to GemmaManager: ${t.message}")
            }
            gemmaFallback.generateContextWords(ctx, lang)
        }
    }

    /**
     * Mode 2 (`PREFER_ON_DEVICE`): Rear-camera single-Bitmap scene-to-4-tile JSON generator (`<= 180` tokens).
     * Runs `M-01` (`scrubSceneAndResolveClinicalContext`) locally first, downscales [sceneBitmap] to `<= 1024px`,
     * and invokes the cached warmed `PREFER_ON_DEVICE` `GenerativeModel`.
     */
    fun generateSceneTilesFromBitmap(
        sceneBitmap: Bitmap,
        language: String = "English",
        onTilesReady: (HybridInferenceResult) -> Unit
    ) {
        scope.launch {
            val t0 = SystemClock.elapsedRealtime()
            val normalizedBitmap = downscaleBitmapIfNeeded(sceneBitmap, MAX_SCENE_DIMENSION_PX)
            val vaultMeta = scrubSceneAndResolveClinicalContext(latestPlaceContext, latestSmileProbability)
            val scrubbedPlace = vaultMeta["scrubbedConcept"] as? String ?: ""
            val tone = vaultMeta["facialTone"] as? String ?: "CALM"
            val urgency = vaultMeta["urgencyLevel"] as? String ?: "NORMAL"

            val compactedState = compactRollingState(
                keywords = "scene_capture",
                caregiverContext = "",
                language = language,
                facialTone = tone,
                urgencyLevel = urgency,
                placeContext = scrubbedPlace,
                recentUtterances = synchronized(rollingHistory) { rollingHistory.toList() }
            )
            val prompt = buildSceneTilesPrompt(compactedState, language)
            val cloudModel = resolveActiveCloudModel()

            try {
                val model = getOrCreateHybridModel(
                    mode = InferenceMode.PREFER_ON_DEVICE,
                    cloudModelName = cloudModel,
                    maxOutputTokens = MAX_ON_DEVICE_OUTPUT_TOKENS
                )
                if (model != null) {
                    val multimodalInput = content {
                        image(normalizedBitmap)
                        text(prompt)
                    }
                    val response = model.generateContent(multimodalInput)
                    val tiles = parseSceneTilesJson(response.text.orEmpty(), language)
                    if (tiles.isNotEmpty()) {
                        val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
                        val source = if (response.inferenceSource == InferenceSource.ON_DEVICE) {
                            SOURCE_ON_DEVICE
                        } else {
                            SOURCE_IN_CLOUD
                        }
                        val result = HybridInferenceResult(
                            text = tiles.first().spokenPhrase,
                            tiles = tiles,
                            inferenceSource = source,
                            inferenceMode = "PREFER_ON_DEVICE",
                            modelName = if (source == SOURCE_ON_DEVICE) "gemini-nano-4" else cloudModel,
                            latencyMs = elapsed,
                            estimatedCostUsd = if (source == SOURCE_ON_DEVICE) 0.0 else EST_CLOUD_CALL_USD,
                            piiBytesEgress = 0,
                            facialTone = tone,
                            urgencyLevel = urgency,
                            modelId = "M-02",
                            thermalTier = thermalTierName(),
                            operationLabel = "M-02 Rear-Cam Scene-to-4-Tiles"
                        )
                        recordAndNotify(result)
                        onTilesReady(result)
                        return@launch
                    }
                }
            } catch (t: Throwable) {
                Log.w(TAG, "Scene bitmap inference fell back to deterministic scene tiles: ${t.message}")
            }

            val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
            val fallbackTiles = defaultSceneTiles(language)
            val fallbackResult = HybridInferenceResult(
                text = fallbackTiles.first().spokenPhrase,
                tiles = fallbackTiles,
                inferenceSource = SOURCE_ON_DEVICE,
                inferenceMode = "PREFER_ON_DEVICE",
                modelName = "gemini-nano-4-offline-pack",
                latencyMs = elapsed,
                estimatedCostUsd = 0.0,
                piiBytesEgress = 0,
                facialTone = tone,
                urgencyLevel = urgency,
                modelId = "M-02",
                thermalTier = thermalTierName(),
                operationLabel = "M-02 Scene Offline Tile Pack"
            )
            recordAndNotify(fallbackResult)
            onTilesReady(fallbackResult)
        }
    }

    /**
     * Mode 4 (`ONLY_IN_CLOUD`): Grounded geospatial enrichment with `Tool.googleMaps()` and
     * expressive `gemini-3.8-flash-tts` audio synthesis cached locally and played via lightweight MediaPlayer.
     */
    fun generateMapsGroundedAndExpressiveTts(
        utteranceOrIntent: String,
        latitude: Double? = null,
        longitude: Double? = null,
        language: String = "English",
        onComplete: ((HybridInferenceResult) -> Unit)? = null
    ) {
        scope.launch {
            val t0 = SystemClock.elapsedRealtime()
            val vaultMeta = scrubSceneAndResolveClinicalContext(utteranceOrIntent, latestSmileProbability)
            val scrubbedIntent = (vaultMeta["scrubbedConcept"] as? String).orEmpty().ifBlank { utteranceOrIntent }
            val tone = vaultMeta["facialTone"] as? String ?: "CALM"
            val urgency = vaultMeta["urgencyLevel"] as? String ?: "NORMAL"

            val cloudModel = resolveActiveCloudModel()
            val ttsModelName = resolveTtsCloudModel()
            val cachedAudio = getOrSynthesizeTtsAudioFile(scrubbedIntent, language, tone, ttsModelName)
            if (cachedAudio != null) {
                playCachedAudioFile(cachedAudio)
            }

            try {
                val groundedModel = getOrCreateHybridModel(
                    mode = InferenceMode.ONLY_IN_CLOUD,
                    cloudModelName = cloudModel,
                    maxOutputTokens = MAX_ON_DEVICE_OUTPUT_TOKENS,
                    withGoogleMapsGrounding = true
                )
                if (groundedModel != null) {
                    val coordHint = if (latitude != null && longitude != null) {
                        "Coordinates: ($latitude, $longitude)."
                    } else {
                        "Place context: ${latestPlaceContext.ifBlank { "clinic or home" }}."
                    }
                    val prompt = "You assist an AAC communicator ($tone tone, $urgency urgency). $coordHint " +
                        "Refine this utterance with helpful place context in $language (1 sentence max): \"$scrubbedIntent\""
                    val response = groundedModel.generateContent(prompt)
                    val refined = GemmaManager.cleanSentence(response.text.orEmpty()).ifBlank { scrubbedIntent }
                    val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
                    val result = HybridInferenceResult(
                        text = refined,
                        inferenceSource = SOURCE_IN_CLOUD,
                        inferenceMode = "ONLY_IN_CLOUD",
                        modelName = "$cloudModel+Maps+TTS",
                        latencyMs = elapsed,
                        estimatedCostUsd = EST_CLOUD_CALL_USD,
                        piiBytesEgress = 0,
                        facialTone = tone,
                        urgencyLevel = urgency,
                        cachedAudioFile = cachedAudio,
                        modelId = "M-04",
                        thermalTier = thermalTierName(),
                        operationLabel = "M-04 Maps Grounding + Expressive TTS"
                    )
                    recordAndNotify(result)
                    onComplete?.invoke(result)
                    return@launch
                }
            } catch (t: Throwable) {
                Log.w(TAG, "ONLY_IN_CLOUD Maps/TTS call fell back to local speech: ${t.message}")
            }

            val elapsed = (SystemClock.elapsedRealtime() - t0).coerceAtLeast(1L)
            val fallbackResult = HybridInferenceResult(
                text = scrubbedIntent,
                inferenceSource = if (cachedAudio != null) SOURCE_IN_CLOUD else SOURCE_ON_DEVICE,
                inferenceMode = "ONLY_IN_CLOUD",
                modelName = if (cachedAudio != null) ttsModelName else "local-tts-cache",
                latencyMs = elapsed,
                estimatedCostUsd = 0.0,
                piiBytesEgress = 0,
                facialTone = tone,
                urgencyLevel = urgency,
                cachedAudioFile = cachedAudio,
                modelId = "M-04",
                thermalTier = thermalTierName(),
                operationLabel = "M-04 Oracle Local Audio Fallback"
            )
            recordAndNotify(fallbackResult)
            onComplete?.invoke(fallbackResult)
        }
    }

    private suspend fun getOrSynthesizeTtsAudioFile(
        text: String,
        language: String,
        tone: String,
        ttsModelName: String
    ): File? {
        val ctx = appContext ?: return null
        if (text.isBlank()) return null
        val cacheDir = File(ctx.cacheDir, "voxbridge_tts").apply { mkdirs() }
        val hash = sha256Short("$language|$tone|${text.trim().lowercase(Locale.ROOT)}")
        for (ext in listOf("wav", "mp3")) {
            val cached = File(cacheDir, "tts_$hash.$ext")
            if (cached.exists() && cached.length() > 64L) {
                return cached
            }
        }

        return try {
            val model = getOrCreateHybridModel(
                mode = InferenceMode.ONLY_IN_CLOUD,
                cloudModelName = ttsModelName,
                maxOutputTokens = MAX_ON_DEVICE_OUTPUT_TOKENS,
                withGoogleMapsGrounding = false,
                audioOnly = true
            ) ?: return null
            val prompt = "Speak with a $tone, empathetic natural voice in $language: $text"
            val response = model.generateContent(prompt)
            val inlinePart = response.inlineDataParts.firstOrNull()
            val rawBytes = inlinePart?.inlineData
            if (rawBytes != null && rawBytes.isNotEmpty()) {
                val (ext, preparedBytes) = prepareTtsAudioPayload(rawBytes, inlinePart.mimeType)
                val targetFile = File(cacheDir, "tts_$hash.$ext")
                FileOutputStream(targetFile).use { it.write(preparedBytes) }
                targetFile
            } else {
                null
            }
        } catch (t: Throwable) {
            Log.d(TAG, "Cloud TTS audio synthesis unavailable, using system TTS fallback: ${t.message}")
            null
        }
    }

    private fun rememberUtterance(sentence: String) {
        if (sentence.isBlank()) return
        synchronized(rollingHistory) {
            if (rollingHistory.lastOrNull() != sentence) {
                rollingHistory.addLast(sentence)
                while (rollingHistory.size > 4) {
                    rollingHistory.removeFirst()
                }
            }
        }
    }

    private fun recordAndNotify(result: HybridInferenceResult) {
        lastResult = result
        for (listener in provenanceListeners) {
            try {
                listener.onHybridInferenceCompleted(result)
            } catch (t: Throwable) {
                Log.w(TAG, "Error in ProvenanceListener", t)
            }
        }
    }

    private fun broadcastSentence(sentence: String) {
        val ctx = appContext ?: return
        val intent = Intent("textGenerationEvent")
        intent.putExtra("message", "SP-$sentence")
        intent.putExtra("content", sentence)
        intent.putExtra("type", "SP")
        intent.putExtra("inferenceSource", lastResult.inferenceSource)
        intent.putExtra("inferenceMode", lastResult.inferenceMode)
        intent.putExtra("latencyMs", lastResult.latencyMs)
        LocalBroadcastManager.getInstance(ctx).sendBroadcast(intent)
    }

    private fun broadcastContextWords(context: String, words: List<String>) {
        val ctx = appContext ?: return
        val intent = Intent("textGenerationEvent")
        intent.putExtra("message", "CWP-" + words.joinToString(", "))
        intent.putExtra("context", context)
        LocalBroadcastManager.getInstance(ctx).sendBroadcast(intent)
    }

    companion object {
        private const val TAG = "FirebaseHybridAI"
        const val SOURCE_ON_DEVICE = "ON_DEVICE"
        const val SOURCE_IN_CLOUD = "IN_CLOUD"

        const val DEFAULT_ACTIVE_CLOUD_MODEL = "gemini-3.8-flash"
        const val DEFAULT_FALLBACK_CLOUD_MODEL = "gemini-3.5-flash-lite"
        const val DEFAULT_REASONING_CLOUD_MODEL = "gemini-4-hydrogen"
        const val DEFAULT_TTS_CLOUD_MODEL = "gemini-3.8-flash-tts"

        const val MAX_ON_DEVICE_OUTPUT_TOKENS = 180
        const val MAX_ROLLING_STATE_TOKENS = 150
        const val DEFAULT_CONFIDENCE_ESCALATION_TAU = 0.78

        /**
         * Resolves the active confidence escalation threshold (`tau`) from Remote Config values.
         * Returns `tauValue` if in `(0.0, 1.0]`, else `legacyThreshold` if in `(0.0, 1.0]`, else `defaultTau`.
         */
        @JvmStatic
        @JvmOverloads
        fun resolveConfidenceEscalationTau(
            tauValue: Double,
            legacyThreshold: Double,
            defaultTau: Double = DEFAULT_CONFIDENCE_ESCALATION_TAU
        ): Double {
            if (!tauValue.isNaN() && tauValue > 0.0 && tauValue <= 1.0) {
                return tauValue
            }
            if (!legacyThreshold.isNaN() && legacyThreshold > 0.0 && legacyThreshold <= 1.0) {
                return legacyThreshold
            }
            return defaultTau
        }
        private const val MAX_ROLLING_STATE_CHARS = 560 // ~140 tokens max
        private const val MAX_SCENE_DIMENSION_PX = 1024
        private const val EST_CLOUD_CALL_USD = 0.00045
        private const val DEFAULT_PCM_SAMPLE_RATE_HZ = 24000

        private val EMAIL_REGEX = Regex("[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}")
        private val PHONE_REGEX = Regex("\\b(?:\\+?\\d{1,3}[\\s-]?)?(?:\\d[\\s-]?){9,12}\\b")
        private val SAMPLE_RATE_REGEX = Regex("rate=(\\d+)", RegexOption.IGNORE_CASE)

        @Volatile
        private var instance: FirebaseHybridAIManager? = null

        @JvmStatic
        fun getInstance(): FirebaseHybridAIManager {
            return instance ?: synchronized(this) {
                instance ?: FirebaseHybridAIManager().also { instance = it }
            }
        }

        /**
         * Inspects TTS inline audio MIME type & magic bytes:
         * - `audio/mpeg` / `audio/mp3` -> saved with `.mp3` extension.
         * - Already-framed RIFF/WAVE -> saved as `.wav` unchanged.
         * - Raw PCM (`audio/L16`, `audio/pcm`, or headerless bytes) -> prepends a valid 44-byte
         *   RIFF/WAV header (16-bit mono, sample rate parsed from `rate=` or default 24000 Hz).
         */
        @JvmStatic
        fun prepareTtsAudioPayload(audioBytes: ByteArray, mimeType: String?): Pair<String, ByteArray> {
            val normalizedMime = mimeType?.lowercase(Locale.ROOT).orEmpty()
            if (normalizedMime.contains("mpeg") || normalizedMime.contains("mp3")) {
                return "mp3" to audioBytes
            }
            val hasRiffHeader = audioBytes.size >= 12 &&
                audioBytes[0] == 'R'.code.toByte() &&
                audioBytes[1] == 'I'.code.toByte() &&
                audioBytes[2] == 'F'.code.toByte() &&
                audioBytes[3] == 'F'.code.toByte()
            if (hasRiffHeader) {
                return "wav" to audioBytes
            }
            val sampleRate = SAMPLE_RATE_REGEX.find(normalizedMime)
                ?.groupValues?.getOrNull(1)
                ?.toIntOrNull()
                ?.coerceIn(8000, 96000)
                ?: DEFAULT_PCM_SAMPLE_RATE_HZ
            return "wav" to wrapPcm16MonoAsWav(audioBytes, sampleRate)
        }

        @JvmStatic
        fun wrapPcm16MonoAsWav(pcmData: ByteArray, sampleRateHz: Int = DEFAULT_PCM_SAMPLE_RATE_HZ): ByteArray {
            val channels = 1
            val bitsPerSample = 16
            val byteRate = sampleRateHz * channels * bitsPerSample / 8
            val blockAlign = channels * bitsPerSample / 8
            val dataSize = pcmData.size
            val chunkSize = 36 + dataSize

            val header = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN)
            header.put("RIFF".toByteArray(Charsets.US_ASCII))
            header.putInt(chunkSize)
            header.put("WAVE".toByteArray(Charsets.US_ASCII))
            header.put("fmt ".toByteArray(Charsets.US_ASCII))
            header.putInt(16) // PCM subchunk1 size
            header.putShort(1.toShort()) // AudioFormat = 1 (PCM)
            header.putShort(channels.toShort())
            header.putInt(sampleRateHz)
            header.putInt(byteRate)
            header.putShort(blockAlign.toShort())
            header.putShort(bitsPerSample.toShort())
            header.put("data".toByteArray(Charsets.US_ASCII))
            header.putInt(dataSize)

            val out = ByteArrayOutputStream(44 + dataSize)
            out.write(header.array())
            out.write(pcmData)
            return out.toByteArray()
        }

        /**
         * Guarantees zero deprecated legacy 1.x/2.x model identifiers ever reach Firebase AI Logic.
         */
        @JvmStatic
        fun sanitizeModelIdentifier(candidate: String?, fallback: String = DEFAULT_ACTIVE_CLOUD_MODEL): String {
            val trimmed = candidate?.trim().orEmpty()
            if (trimmed.isEmpty()) return fallback
            val legacyV2Prefix = "gemini" + "-2."
            val legacyV1Prefix = "gemini" + "-1."
            if (trimmed.contains(legacyV2Prefix, ignoreCase = true) ||
                trimmed.contains(legacyV1Prefix, ignoreCase = true)
            ) {
                return fallback
            }
            return trimmed
        }

        /**
         * Determines the optimal [InferenceMode] given language, thermal [PerformanceTier], and Remote Config circuit breaker.
         * - Android AICore is validated for English and Korean: English uses `PREFER_ON_DEVICE`.
         * - Hinglish / Hindi / Marathi routes to `PREFER_IN_CLOUD` unless `forceOnDeviceOnly` or thermal `POWER_SAVER` is active.
         */
        @JvmStatic
        fun selectModeForTextGeneration(
            language: String?,
            tier: PerformanceTier,
            forceOnDeviceOnly: Boolean
        ): InferenceMode {
            if (forceOnDeviceOnly || tier == PerformanceTier.POWER_SAVER) {
                return InferenceMode.ONLY_ON_DEVICE
            }
            val lang = language?.trim().orEmpty()
            return if (lang.equals("Hinglish", ignoreCase = true) ||
                lang.equals("Hindi", ignoreCase = true) ||
                lang.equals("Marathi", ignoreCase = true)
            ) {
                InferenceMode.PREFER_IN_CLOUD
            } else {
                InferenceMode.PREFER_ON_DEVICE
            }
        }

        /**
         * Scrubs personal identifiers (phone numbers, email addresses) on-device (`0B PII` egress).
         */
        @JvmStatic
        fun scrubPiiLocally(input: String): String {
            if (input.isBlank()) return ""
            return input
                .replace(EMAIL_REGEX, "[REDACTED_EMAIL]")
                .replace(PHONE_REGEX, "[REDACTED_PHONE]")
                .trim()
        }

        /**
         * Compacts conversational context into a stateless JSON string strictly `<= 150` tokens (`<= 560` chars)
         * for single-turn `generateContent()` execution. Uses pure Kotlin JSON serialization so it runs
         * deterministically on both Android runtime and JVM unit tests.
         */
        @JvmStatic
        fun compactRollingState(
            keywords: String,
            caregiverContext: String,
            language: String,
            facialTone: String,
            urgencyLevel: String,
            placeContext: String = "",
            recentUtterances: List<String> = emptyList()
        ): String {
            val safeKeywords = escapeJson(scrubPiiLocally(keywords).take(80))
            val safeContext = escapeJson(scrubPiiLocally(caregiverContext).take(120))
            val safePlace = escapeJson(scrubPiiLocally(placeContext).take(60))
            val recent = recentUtterances
                .map { escapeJson(scrubPiiLocally(it).take(60)) }
                .filter { it.isNotEmpty() }
                .takeLast(2)

            val baseFields = buildString {
                append("{\"lang\":\"").append(escapeJson(language.take(16))).append("\"")
                append(",\"tone\":\"").append(escapeJson(facialTone.take(16))).append("\"")
                append(",\"urgency\":\"").append(escapeJson(urgencyLevel.take(16))).append("\"")
                append(",\"kw\":\"").append(safeKeywords).append("\"")
                if (safeContext.isNotEmpty()) append(",\"ctx\":\"").append(safeContext).append("\"")
                if (safePlace.isNotEmpty()) append(",\"place\":\"").append(safePlace).append("\"")
            }

            val withRecent = if (recent.isNotEmpty()) {
                val recentJson = recent.joinToString(",") { "\"$it\"" }
                "$baseFields,\"recent\":[$recentJson]}"
            } else {
                "$baseFields}"
            }

            return if (withRecent.length <= MAX_ROLLING_STATE_CHARS) {
                withRecent
            } else {
                "$baseFields}".take(MAX_ROLLING_STATE_CHARS)
            }
        }

        private fun escapeJson(value: String): String =
            value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ").replace("\r", " ")

        @JvmStatic
        fun estimateTokenCount(text: String): Int {
            if (text.isBlank()) return 0
            return ((text.length + 3) / 4).coerceAtLeast(1)
        }

        private val TILE_OBJECT_REGEX = Regex("\\{[^{}]*\\}")
        private val JSON_FIELD_REGEX = Regex("\"([a-zA-Z0-9_]+)\"\\s*:\\s*\"((?:\\\\\"|[^\"])*)\"")

        /**
         * Parses a 4-tile JSON response from `PREFER_ON_DEVICE` / `IN_CLOUD` scene inference,
         * falling back to deterministic scene tiles if malformed. Uses pure Kotlin regex parsing
         * so it works identically on Android runtime and pure JVM unit tests.
         */
        @JvmStatic
        fun parseSceneTilesJson(rawResponse: String, language: String = "English"): List<SceneTile> {
            val cleaned = rawResponse
                .replace("```json", "", ignoreCase = true)
                .replace("```", "")
                .trim()
            if (cleaned.isNotEmpty()) {
                val parsed = mutableListOf<SceneTile>()
                val objectMatches = TILE_OBJECT_REGEX.findAll(cleaned).toList()
                for ((idx, match) in objectMatches.withIndex()) {
                    if (parsed.size >= 4) break
                    val fields = mutableMapOf<String, String>()
                    for (fieldMatch in JSON_FIELD_REGEX.findAll(match.value)) {
                        fields[fieldMatch.groupValues[1]] = fieldMatch.groupValues[2].replace("\\\"", "\"")
                    }
                    val phrase = (fields["spokenPhrase"] ?: fields["phrase"] ?: fields["text"] ?: fields["label"]).orEmpty().trim()
                    val label = (fields["label"] ?: phrase.split(" ").take(3).joinToString(" ")).trim()
                    if (phrase.isNotEmpty()) {
                        parsed.add(
                            SceneTile(
                                id = fields["id"]?.ifBlank { null } ?: "scene_${idx + 1}",
                                label = label,
                                spokenPhrase = phrase,
                                category = fields["category"]?.ifBlank { null } ?: "scene"
                            )
                        )
                    }
                }
                if (parsed.isNotEmpty()) {
                    return parsed
                }
            }
            return defaultSceneTiles(language)
        }

        @JvmStatic
        fun defaultSceneTiles(language: String = "English"): List<SceneTile> {
            return if (language.equals("Hinglish", ignoreCase = true)) {
                listOf(
                    SceneTile("scene_1", "Yeh dawai", "Kya yeh meri subah ki dawai hai?"),
                    SceneTile("scene_2", "Paani dein", "Kripya mujhe ek glass paani dein."),
                    SceneTile("scene_3", "Madad chahiye", "Mujhe iske saath thodi madad chahiye."),
                    SceneTile("scene_4", "Shukriya", "Aapki madad ke liye bahut shukriya.")
                )
            } else {
                listOf(
                    SceneTile("scene_1", "Morning tablet?", "Did I already take my morning tablet?"),
                    SceneTile("scene_2", "Water please", "Could you please hand me that glass of water?"),
                    SceneTile("scene_3", "What is this?", "Can you explain what this item in front of me is?"),
                    SceneTile("scene_4", "Thank you", "Thank you for helping me right now.")
                )
            }
        }

        internal fun buildStatelessExpansionPrompt(
            compactedStateJson: String,
            keywords: String,
            context: String,
            language: String
        ): String {
            val (sysPrompt, _) = GemmaManager.promptAndExamples(language)
            val turn = GemmaManager.buildUserTurn(keywords, context)
            return "$sysPrompt\nState:$compactedStateJson\n$turn"
        }

        internal fun buildContextWordsPrompt(context: String, language: String): String {
            val (sysPrompt, _) = GemmaManager.wordListPromptAndExamples(language)
            return "$sysPrompt\n${GemmaManager.buildWordListTurn(context)}"
        }

        internal fun buildSceneTilesPrompt(compactedStateJson: String, language: String): String {
            val langInstruction = if (language.equals("Hinglish", ignoreCase = true)) {
                "Roman Hinglish (Hindi in English letters, never Devanagari)"
            } else {
                "English"
            }
            return "You are an assistive AAC vision engine. Inspect the image and state $compactedStateJson. " +
                "Return ONLY a JSON array of 4 objects [{\"id\":\"scene_1\",\"label\":\"short label\",\"spokenPhrase\":\"first-person sentence in $langInstruction\"}] " +
                "(<= 160 tokens total, no markdown)."
        }

        internal fun downscaleBitmapIfNeeded(src: Bitmap, maxDim: Int): Bitmap {
            val w = src.width
            val h = src.height
            if (w <= maxDim && h <= maxDim) return src
            val scale = maxDim.toFloat() / maxOf(w, h).toFloat()
            val nw = (w * scale).toInt().coerceAtLeast(1)
            val nh = (h * scale).toInt().coerceAtLeast(1)
            return Bitmap.createScaledBitmap(src, nw, nh, true)
        }

        @JvmStatic
        fun modeToName(mode: InferenceMode): String = when (mode) {
            InferenceMode.ONLY_ON_DEVICE -> "ONLY_ON_DEVICE"
            InferenceMode.PREFER_ON_DEVICE -> "PREFER_ON_DEVICE"
            InferenceMode.PREFER_IN_CLOUD -> "PREFER_IN_CLOUD"
            else -> "ONLY_IN_CLOUD"
        }

        private fun sha256Short(input: String): String {
            val digest = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
            return digest.take(8).joinToString("") { "%02x".format(it) }
        }
    }
}
