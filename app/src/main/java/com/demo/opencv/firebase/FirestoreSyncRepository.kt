package com.demo.opencv.firebase

import android.util.Log
import com.demo.opencv.AI.ClinicalContextHelper
import com.demo.opencv.AI.FirebaseHybridAIManager
import com.demo.opencv.metrics.TrialResult
import com.demo.opencv.personal.PersonalLexicon
import com.demo.opencv.yesno.Answer
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.SetOptions
import java.security.MessageDigest
import java.util.Locale
import java.util.UUID

/**
 * Offline-persistent Cloud Firestore synchronization repository for VoxBridge (`F-07`).
 *
 * Synchronizes the Android Pocket Communicator (`com.vakyam.app`) with the Chrome 139+
 * SLP & Caregiver Workbench (`VoxBridge/web/`) under `rooms/{roomCode}` across 6 subcollections:
 * - `utterances` (`E-02 UtteranceEvent`)
 * - `caregiverPrompts` (`E-03 CaregiverPrompt` <-> `YesNoController`)
 * - `therapyBoards` (`E-04 TherapyBoard` -> `QuickChatManager`)
 * - `lexicon` (`E-05 LexiconEntry`)
 * - `typingTrials` (`E-05 TypingTrial`)
 * - `hybridTelemetry` (`E-06 HybridTelemetryEvent`)
 */
class FirestoreSyncRepository(
    private val firestoreProvider: () -> FirebaseFirestore? = {
        try {
            FirebaseFirestore.getInstance()
        } catch (_: Throwable) {
            null
        }
    }
) {

    fun interface CaregiverPromptListener {
        fun onRemoteCaregiverPrompt(promptId: String, question: String)
    }

    fun interface TherapyBoardListener {
        fun onRemoteTherapyBoard(boardTitle: String, phrases: List<String>)
    }

    private var promptRegistration: ListenerRegistration? = null
    private var boardRegistration: ListenerRegistration? = null
    private var activeRoomCode: String? = null
    private val handledPromptIds = LinkedHashSet<String>()
    private val handledBoardIds = LinkedHashSet<String>()

    /**
     * Starts real-time offline-capable listeners for `rooms/{roomCode}/caregiverPrompts`
     * and `rooms/{roomCode}/therapyBoards`, and registers the active room session (`E-01`).
     */
    fun startRoomListeners(
        roomCode: String,
        promptListener: CaregiverPromptListener?,
        boardListener: TherapyBoardListener?
    ) {
        val normalizedRoom = normalizeRoomCode(roomCode)
        if (activeRoomCode != normalizedRoom) {
            handledPromptIds.clear()
            handledBoardIds.clear()
            activeRoomCode = normalizedRoom
        }
        stopListeners()
        val db = firestoreProvider() ?: return

        try {
            val roomRef = db.collection(COLLECTION_ROOMS).document(normalizedRoom)
            roomRef.set(
                mapOf(
                    "roomCode" to normalizedRoom,
                    "lastActiveAt" to System.currentTimeMillis(),
                    "platform" to "ANDROID",
                    "appId" to "com.vakyam.app"
                ),
                SetOptions.merge()
            )

            promptRegistration = roomRef.collection(SUB_CAREGIVER_PROMPTS)
                .addSnapshotListener { snapshot, error ->
                    if (error != null || snapshot == null) return@addSnapshotListener
                    for (doc in snapshot.documents) {
                        val promptId = doc.id
                        val status = doc.getString("status") ?: "PENDING"
                        val question = (doc.getString("questionText") ?: doc.getString("question"))?.trim().orEmpty()
                        if (status.equals("PENDING", ignoreCase = true) &&
                            question.isNotEmpty() &&
                            handledPromptIds.add(promptId)
                        ) {
                            promptListener?.onRemoteCaregiverPrompt(promptId, question)
                        }
                    }
                }

            boardRegistration = roomRef.collection(SUB_THERAPY_BOARDS)
                .addSnapshotListener { snapshot, error ->
                    if (error != null || snapshot == null) return@addSnapshotListener
                    for (doc in snapshot.documents) {
                        val boardId = doc.id
                        if (!handledBoardIds.add(boardId)) continue
                        val title = doc.getString("title")?.trim().orEmpty().ifEmpty { "SLP Therapy Board" }
                        val rawTiles = doc.get("tiles") as? List<*> ?: emptyList<Any>()
                        val phrases = extractPhrasesFromTilesPayload(rawTiles)
                        if (phrases.isNotEmpty()) {
                            boardListener?.onRemoteTherapyBoard(title, phrases)
                        }
                    }
                }
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to attach Firestore room listeners for $normalizedRoom: ${t.message}")
        }
    }

    fun stopListeners() {
        runCatching { promptRegistration?.remove() }
        runCatching { boardRegistration?.remove() }
        promptRegistration = null
        boardRegistration = null
    }

    /**
     * Publishes a spoken or "Send & Sync" utterance (`E-02 UtteranceEvent`) to `rooms/{roomCode}/utterances`.
     */
    fun publishUtterance(
        roomCode: String,
        text: String,
        language: String,
        smilingProbability: Float,
        hybridResult: FirebaseHybridAIManager.HybridInferenceResult?
    ): Map<String, Any> {
        val payload = buildUtterancePayload(roomCode, text, language, smilingProbability, hybridResult)
        val db = firestoreProvider() ?: return payload
        val normalizedRoom = payload["roomCode"] as String
        val utteranceId = payload["utteranceId"] as String
        try {
            db.collection(COLLECTION_ROOMS)
                .document(normalizedRoom)
                .collection(SUB_UTTERANCES)
                .document(utteranceId)
                .set(payload, SetOptions.merge())
        } catch (t: Throwable) {
            Log.w(TAG, "Deferred offline utterance sync: ${t.message}")
        }
        return payload
    }

    /**
     * Writes the patient's gaze/touch `YES` or `NO` answer back to `rooms/{roomCode}/caregiverPrompts/{promptId}`.
     */
    fun submitCaregiverPromptAnswer(
        roomCode: String,
        promptId: String?,
        answer: Answer
    ): Map<String, Any> {
        val update = buildCaregiverAnswerPayload(promptId, answer)
        if (promptId.isNullOrBlank()) return update
        val db = firestoreProvider() ?: return update
        val normalizedRoom = normalizeRoomCode(roomCode)
        try {
            db.collection(COLLECTION_ROOMS)
                .document(normalizedRoom)
                .collection(SUB_CAREGIVER_PROMPTS)
                .document(promptId)
                .set(update, SetOptions.merge())
        } catch (t: Throwable) {
            Log.w(TAG, "Deferred caregiver prompt reply sync: ${t.message}")
        }
        return update
    }

    /**
     * Logs a hybrid inference telemetry event (`E-06 HybridTelemetryEvent`) to `rooms/{roomCode}/hybridTelemetry`.
     */
    fun recordHybridTelemetry(
        roomCode: String,
        result: FirebaseHybridAIManager.HybridInferenceResult
    ): Map<String, Any> {
        val payload = buildTelemetryPayload(roomCode, result)
        val db = firestoreProvider() ?: return payload
        val normalizedRoom = payload["roomCode"] as String
        val eventId = payload["eventId"] as String
        try {
            db.collection(COLLECTION_ROOMS)
                .document(normalizedRoom)
                .collection(SUB_HYBRID_TELEMETRY)
                .document(eventId)
                .set(payload, SetOptions.merge())
        } catch (t: Throwable) {
            Log.w(TAG, "Deferred hybrid telemetry sync: ${t.message}")
        }
        return payload
    }

    /**
     * Syncs top personalized vocabulary entries (`E-05 LexiconEntry`) to `rooms/{roomCode}/lexicon`.
     * Uses SHA-256 document IDs so non-ASCII Hindi/Marathi Devanagari entries never collide.
     */
    fun syncLexiconSnapshot(roomCode: String, lexicon: PersonalLexicon?, language: String = "en") {
        if (lexicon == null) return
        val db = firestoreProvider() ?: return
        val normalizedRoom = normalizeRoomCode(roomCode)
        try {
            val topPhrases = lexicon.phraseEntries().take(15)
            val col = db.collection(COLLECTION_ROOMS).document(normalizedRoom).collection(SUB_LEXICON)
            for (entry in topPhrases) {
                if (entry.text.isBlank()) continue
                val payload = buildLexiconPayload(
                    word = entry.text,
                    frequency = entry.count,
                    lastUsedAt = entry.lastUsed,
                    language = language
                )
                val docId = payload["wordId"] as String
                col.document(docId).set(payload, SetOptions.merge())
            }
        } catch (t: Throwable) {
            Log.w(TAG, "Deferred lexicon sync: ${t.message}")
        }
    }

    /**
     * Syncs a completed typing trial (`E-05 TypingTrial`) to `rooms/{roomCode}/typingTrials`.
     */
    fun publishTypingTrial(roomCode: String, trial: TrialResult?): Map<String, Any>? {
        if (trial == null) return null
        val payload = buildTypingTrialPayload(roomCode, trial)
        val db = firestoreProvider() ?: return payload
        val normalizedRoom = payload["roomCode"] as String
        val trialId = payload["trialId"] as String
        try {
            db.collection(COLLECTION_ROOMS)
                .document(normalizedRoom)
                .collection(SUB_TYPING_TRIALS)
                .document(trialId)
                .set(payload, SetOptions.merge())
        } catch (t: Throwable) {
            Log.w(TAG, "Deferred typing trial sync: ${t.message}")
        }
        return payload
    }

    companion object {
        private const val TAG = "FirestoreSyncRepo"
        const val DEFAULT_ROOM_CODE = "VOX26A"
        const val COLLECTION_ROOMS = "rooms"
        const val SUB_UTTERANCES = "utterances"
        const val SUB_CAREGIVER_PROMPTS = "caregiverPrompts"
        const val SUB_THERAPY_BOARDS = "therapyBoards"
        const val SUB_LEXICON = "lexicon"
        const val SUB_TYPING_TRIALS = "typingTrials"
        const val SUB_HYBRID_TELEMETRY = "hybridTelemetry"

        @Volatile
        private var instance: FirestoreSyncRepository? = null

        @JvmStatic
        fun getInstance(): FirestoreSyncRepository {
            return instance ?: synchronized(this) {
                instance ?: FirestoreSyncRepository().also { instance = it }
            }
        }

        @JvmStatic
        fun normalizeRoomCode(roomCode: String?): String {
            val cleaned = roomCode?.trim()?.uppercase(Locale.ROOT).orEmpty()
                .filter { it in 'A'..'Z' || it in '0'..'9' }
            return if (cleaned.length == 6) cleaned else DEFAULT_ROOM_CODE
        }

        @JvmStatic
        fun mapFacialToneToCanonicalWebTone(facialTone: String?): String = when (facialTone?.uppercase(Locale.ROOT)) {
            "URGENT", "URGENT_DISTRESS" -> "URGENT_DISTRESS"
            "WARM", "WARM_HAPPY" -> "WARM_HAPPY"
            else -> "NEUTRAL_CALM"
        }

        @JvmStatic
        fun buildLexiconDocId(word: String): String {
            val normalized = word.trim().lowercase(Locale.ROOT)
            val digest = MessageDigest.getInstance("SHA-256").digest(normalized.toByteArray(Charsets.UTF_8))
            val hex = digest.take(8).joinToString("") { "%02x".format(it) }
            return "lex_$hex"
        }

        @JvmStatic
        fun buildLexiconPayload(
            word: String,
            frequency: Int,
            lastUsedAt: Long,
            language: String = "en"
        ): Map<String, Any> {
            val cleanWord = FirebaseHybridAIManager.scrubPiiLocally(word)
            val wordId = buildLexiconDocId(cleanWord)
            return mapOf(
                "wordId" to wordId,
                "word" to cleanWord,
                "frequency" to frequency,
                "lastUsedAt" to lastUsedAt,
                "language" to language,
                "updatedAt" to System.currentTimeMillis()
            )
        }

        @JvmStatic
        fun buildTypingTrialPayload(roomCode: String?, trial: TrialResult): Map<String, Any> {
            val normalizedRoom = normalizeRoomCode(roomCode)
            val trialId = "trial-${UUID.randomUUID().toString().take(12)}"
            val dwellMs = if (trial.selections > 0) (trial.durationMs / trial.selections).coerceAtLeast(0L) else 0L
            return mapOf(
                "trialId" to trialId,
                "roomCode" to normalizedRoom,
                "targetPhrase" to trial.target,
                "typed" to trial.typed,
                "mode" to trial.mode,
                "language" to trial.language,
                "durationMs" to trial.durationMs,
                "wpm" to trial.wordsPerMinute,
                "dwellMs" to dwellMs,
                "errorCount" to trial.corrections,
                "errorPercent" to trial.errorPercent,
                "selections" to trial.selections,
                "corrections" to trial.corrections,
                "conditions" to trial.conditions,
                "completedAt" to trial.timestampMs,
                "timestamp" to trial.timestampMs
            )
        }

        @JvmStatic
        fun buildUtterancePayload(
            roomCode: String?,
            text: String,
            language: String?,
            smilingProbability: Float,
            hybridResult: FirebaseHybridAIManager.HybridInferenceResult?
        ): Map<String, Any> {
            val normalizedRoom = normalizeRoomCode(roomCode)
            val cleanText = FirebaseHybridAIManager.scrubPiiLocally(text)
            val urgency = ClinicalContextHelper.detectUrgencyLevel(cleanText)
            val facialTone = ClinicalContextHelper.resolveFacialTone(
                if (smilingProbability >= 0f) smilingProbability else null,
                urgency
            )
            val canonicalTone = mapFacialToneToCanonicalWebTone(facialTone)
            val now = System.currentTimeMillis()
            val utteranceId = "utt-${UUID.randomUUID().toString().take(12)}"
            return mapOf(
                "utteranceId" to utteranceId,
                "roomCode" to normalizedRoom,
                "text" to cleanText,
                "language" to (language ?: "English"),
                "tone" to canonicalTone,
                "facialTone" to facialTone,
                "urgencyLevel" to urgency,
                "inferenceSource" to (hybridResult?.inferenceSource ?: FirebaseHybridAIManager.SOURCE_ON_DEVICE),
                "inferenceMode" to (hybridResult?.inferenceMode ?: "PREFER_ON_DEVICE"),
                "modelName" to (hybridResult?.modelName ?: "gemini-nano-4"),
                "latencyMs" to (hybridResult?.latencyMs ?: 0L),
                "estimatedCostUsd" to (hybridResult?.estimatedCostUsd ?: 0.0),
                "piiBytesEgress" to 0,
                "createdAt" to now,
                "timestamp" to now,
                "platform" to "ANDROID"
            )
        }

        @JvmStatic
        fun buildCaregiverAnswerPayload(promptId: String?, answer: Answer): Map<String, Any> {
            return mapOf(
                "promptId" to (promptId ?: ""),
                "status" to "ANSWERED",
                "answer" to answer.name,
                "response" to answer.name,
                "answeredBy" to "EYE_GAZE_OVERLAY",
                "answeredAt" to System.currentTimeMillis()
            )
        }

        @JvmStatic
        fun inferModelId(result: FirebaseHybridAIManager.HybridInferenceResult): String {
            if (result.modelId in setOf("M-01", "M-02", "M-03", "M-04")) {
                return result.modelId
            }
            return when (result.inferenceMode) {
                "ONLY_ON_DEVICE" -> "M-01"
                "PREFER_IN_CLOUD" -> "M-03"
                "ONLY_IN_CLOUD" -> "M-04"
                else -> "M-02"
            }
        }

        @JvmStatic
        fun buildTelemetryPayload(
            roomCode: String?,
            result: FirebaseHybridAIManager.HybridInferenceResult
        ): Map<String, Any> {
            val normalizedRoom = normalizeRoomCode(roomCode)
            val savedUsd = if (result.inferenceSource == FirebaseHybridAIManager.SOURCE_ON_DEVICE) 0.00045 else 0.0
            val eventId = "tel-${UUID.randomUUID().toString().take(12)}"
            val modelId = inferModelId(result)
            val outputTokensEst = FirebaseHybridAIManager.estimateTokenCount(result.text)
            return mapOf(
                "eventId" to eventId,
                "roomCode" to normalizedRoom,
                "platform" to "ANDROID",
                "modelId" to modelId,
                "modelName" to result.modelName,
                "inferenceMode" to result.inferenceMode,
                "inferenceSource" to result.inferenceSource,
                "latencyMs" to result.latencyMs,
                "inputTokensEst" to 120,
                "outputTokensEst" to outputTokensEst,
                "estimatedCostUsd" to result.estimatedCostUsd,
                "costSavedUsd" to savedUsd,
                "rawPiiEgressBytes" to 0,
                "thermalTier" to result.thermalTier,
                "operationLabel" to result.operationLabel,
                "facialTone" to result.facialTone,
                "urgencyLevel" to result.urgencyLevel,
                "timestamp" to System.currentTimeMillis()
            )
        }

        @JvmStatic
        fun extractPhrasesFromTilesPayload(rawTiles: List<*>): List<String> {
            val phrases = mutableListOf<String>()
            for (item in rawTiles) {
                when (item) {
                    is String -> {
                        val trimmed = item.trim()
                        if (trimmed.isNotEmpty()) phrases.add(trimmed)
                    }
                    is Map<*, *> -> {
                        val phrase = (item["spokenPhrase"] as? String)
                            ?: (item["phrase"] as? String)
                            ?: (item["text"] as? String)
                            ?: (item["label"] as? String)
                        if (!phrase.isNullOrBlank()) {
                            phrases.add(phrase.trim())
                        }
                    }
                }
            }
            return phrases
        }
    }
}
