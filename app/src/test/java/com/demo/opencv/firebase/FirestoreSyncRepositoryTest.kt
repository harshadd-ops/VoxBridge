package com.demo.opencv.firebase

import com.demo.opencv.AI.FirebaseHybridAIManager
import com.demo.opencv.metrics.TrialResult
import com.demo.opencv.yesno.Answer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class FirestoreSyncRepositoryTest {

    @Test
    fun normalizeRoomCode_normalizesValidCodesAndProvidesDefaultForInvalid() {
        assertEquals("AB12CD", FirestoreSyncRepository.normalizeRoomCode("ab12cd"))
        assertEquals("VOX26A", FirestoreSyncRepository.normalizeRoomCode(""))
        assertEquals("VOX26A", FirestoreSyncRepository.normalizeRoomCode("SHORT"))
    }

    @Test
    fun buildUtterancePayload_populatesCanonicalWebFieldsAndScrubsPii() {
        val hybridResult = FirebaseHybridAIManager.HybridInferenceResult(
            text = "I have chest pain, please help me.",
            inferenceSource = FirebaseHybridAIManager.SOURCE_ON_DEVICE,
            inferenceMode = "PREFER_ON_DEVICE",
            modelName = "gemini-nano-4",
            latencyMs = 112L,
            estimatedCostUsd = 0.0,
            piiBytesEgress = 0,
            facialTone = "URGENT",
            urgencyLevel = "CRITICAL"
        )
        val payload = FirestoreSyncRepository.buildUtterancePayload(
            roomCode = "rm99xy",
            text = "I have chest pain, contact doc@hospital.org",
            language = "English",
            smilingProbability = 0.08f,
            hybridResult = hybridResult
        )

        assertTrue((payload["utteranceId"] as String).startsWith("utt-"))
        assertEquals("RM99XY", payload["roomCode"])
        assertEquals("CRITICAL", payload["urgencyLevel"])
        assertEquals("URGENT", payload["facialTone"])
        assertEquals("URGENT_DISTRESS", payload["tone"])
        assertEquals("ON_DEVICE", payload["inferenceSource"])
        assertEquals("PREFER_ON_DEVICE", payload["inferenceMode"])
        assertEquals(112L, payload["latencyMs"])
        assertEquals(0, payload["piiBytesEgress"])
        assertEquals(payload["createdAt"], payload["timestamp"])
        assertEquals("ANDROID", payload["platform"])
        assertFalse((payload["text"] as String).contains("doc@hospital.org"))
    }

    @Test
    fun buildCaregiverAnswerPayload_marksStatusAnsweredWithBothAnswerAndResponse() {
        val yesPayload = FirestoreSyncRepository.buildCaregiverAnswerPayload("prompt_42", Answer.YES)
        assertEquals("prompt_42", yesPayload["promptId"])
        assertEquals("ANSWERED", yesPayload["status"])
        assertEquals("YES", yesPayload["answer"])
        assertEquals("YES", yesPayload["response"])

        val noPayload = FirestoreSyncRepository.buildCaregiverAnswerPayload("prompt_43", Answer.NO)
        assertEquals("NO", noPayload["answer"])
        assertEquals("NO", noPayload["response"])
    }

    @Test
    fun buildLexiconDocIdAndPayload_handlesNonAsciiMarathiAndHindiWithoutCollisions() {
        val waterId = FirestoreSyncRepository.buildLexiconDocId("पाणी")
        val medId = FirestoreSyncRepository.buildLexiconDocId("औषध")
        assertTrue(waterId.startsWith("lex_"))
        assertTrue(medId.startsWith("lex_"))
        assertNotEquals(waterId, medId)

        val payload = FirestoreSyncRepository.buildLexiconPayload(
            word = "पाणी",
            frequency = 12,
            lastUsedAt = 1700000000000L,
            language = "mr"
        )
        assertEquals(waterId, payload["wordId"])
        assertEquals("पाणी", payload["word"])
        assertEquals(12, payload["frequency"])
        assertEquals(1700000000000L, payload["lastUsedAt"])
        assertEquals("mr", payload["language"])
    }

    @Test
    fun buildTypingTrialPayload_populatesCanonicalWebFields() {
        val trial = TrialResult(
            timestampMs = 1700000123456L,
            mode = "GAZE_LLM",
            language = "English",
            target = "i need water",
            typed = "i need water",
            durationMs = 4000L,
            selections = 10,
            corrections = 1,
            conditions = "indoor"
        )
        val payload = FirestoreSyncRepository.buildTypingTrialPayload("VOX26A", trial)
        assertTrue((payload["trialId"] as String).startsWith("trial-"))
        assertEquals("VOX26A", payload["roomCode"])
        assertEquals("i need water", payload["targetPhrase"])
        assertEquals(400L, payload["dwellMs"])
        assertEquals(1, payload["errorCount"])
        assertEquals(1700000123456L, payload["completedAt"])
        assertEquals(1700000123456L, payload["timestamp"])
    }

    @Test
    fun buildTelemetryPayload_populatesEventIdModelIdAndCanonicalCostFields() {
        val result = FirebaseHybridAIManager.HybridInferenceResult(
            text = "Did I take my morning tablet?",
            inferenceSource = FirebaseHybridAIManager.SOURCE_ON_DEVICE,
            inferenceMode = "PREFER_ON_DEVICE",
            modelName = "gemini-nano-4",
            latencyMs = 95L,
            estimatedCostUsd = 0.0,
            piiBytesEgress = 0,
            modelId = "M-02",
            thermalTier = "FULL",
            operationLabel = "M-02 Rear-Cam Scene-to-4-Tiles"
        )
        val payload = FirestoreSyncRepository.buildTelemetryPayload("VOX26A", result)
        assertTrue((payload["eventId"] as String).startsWith("tel-"))
        assertEquals("M-02", payload["modelId"])
        assertEquals("ANDROID", payload["platform"])
        assertEquals(0, payload["rawPiiEgressBytes"])
        assertTrue((payload["costSavedUsd"] as Double) > 0.0)
        assertEquals("FULL", payload["thermalTier"])
        assertEquals("M-02 Rear-Cam Scene-to-4-Tiles", payload["operationLabel"])
    }

    @Test
    fun extractPhrasesFromTilesPayload_preservesAllEightSlpTherapyBoardTiles() {
        val raw = listOf(
            mapOf("id" to "1", "label" to "Water", "spokenPhrase" to "I would like some water."),
            mapOf("id" to "2", "label" to "Medicine", "spokenPhrase" to "Did I take my morning tablet?"),
            "Please adjust my pillow.",
            mapOf("text" to "Can you call the nurse?"),
            "Thank you so much.",
            mapOf("spokenPhrase" to "Tile six phrase."),
            mapOf("spokenPhrase" to "Tile seven phrase."),
            mapOf("spokenPhrase" to "Tile eight phrase.")
        )
        val phrases = FirestoreSyncRepository.extractPhrasesFromTilesPayload(raw)
        assertEquals(8, phrases.size)
        assertEquals("I would like some water.", phrases[0])
        assertEquals("Tile six phrase.", phrases[5])
        assertEquals("Tile eight phrase.", phrases[7])
    }
}
