@file:OptIn(com.google.firebase.ai.type.PublicPreviewAPI::class)

package com.demo.opencv.AI

import com.demo.opencv.sensors.PerformanceTier
import com.google.firebase.ai.InferenceMode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class FirebaseHybridAIManagerTest {

    @Test
    fun sanitizeModelIdentifier_blocksDeprecatedLegacy2xAndPreservesValid38Models() {
        val legacyPrefix = "gemini-2." + "5"
        assertEquals(
            "gemini-3.8-flash",
            FirebaseHybridAIManager.sanitizeModelIdentifier("$legacyPrefix-flash", "gemini-3.8-flash")
        )
        assertEquals(
            "gemini-3.8-flash",
            FirebaseHybridAIManager.sanitizeModelIdentifier("$legacyPrefix-pro", "gemini-3.8-flash")
        )
        assertEquals(
            "gemini-3.5-flash-lite",
            FirebaseHybridAIManager.sanitizeModelIdentifier("$legacyPrefix-flash-lite", "gemini-3.5-flash-lite")
        )
        assertEquals(
            "gemini-3.8-flash",
            FirebaseHybridAIManager.sanitizeModelIdentifier("", "gemini-3.8-flash")
        )
        assertEquals(
            "gemini-4-hydrogen",
            FirebaseHybridAIManager.sanitizeModelIdentifier("gemini-4-hydrogen", "gemini-3.8-flash")
        )
        assertEquals(
            "gemini-3.8-flash-tts",
            FirebaseHybridAIManager.sanitizeModelIdentifier("gemini-3.8-flash-tts", "gemini-3.8-flash")
        )
    }

    @Test
    fun selectModeForTextGeneration_routesEnglishOnDeviceAndHinglishInCloud() {
        assertEquals(
            InferenceMode.PREFER_ON_DEVICE,
            FirebaseHybridAIManager.selectModeForTextGeneration("English", PerformanceTier.FULL, false)
        )
        assertEquals(
            InferenceMode.PREFER_IN_CLOUD,
            FirebaseHybridAIManager.selectModeForTextGeneration("Hinglish", PerformanceTier.FULL, false)
        )
        assertEquals(
            InferenceMode.PREFER_IN_CLOUD,
            FirebaseHybridAIManager.selectModeForTextGeneration("Hindi", PerformanceTier.BALANCED, false)
        )
    }

    @Test
    fun selectModeForTextGeneration_enforcesOnlyOnDeviceWhenForcedOrPowerSaver() {
        assertEquals(
            InferenceMode.ONLY_ON_DEVICE,
            FirebaseHybridAIManager.selectModeForTextGeneration("Hinglish", PerformanceTier.FULL, true)
        )
        assertEquals(
            InferenceMode.ONLY_ON_DEVICE,
            FirebaseHybridAIManager.selectModeForTextGeneration("English", PerformanceTier.POWER_SAVER, false)
        )
    }

    @Test
    fun compactRollingState_staysUnder150TokenCeilingAndScrubsPii() {
        val longHistory = listOf(
            "Contact me at patient.name@example.com or +91 98765 43210 immediately",
            "I took my blood pressure tablet at 8 AM with warm water",
            "My daughter will visit the clinic in the afternoon"
        )
        val stateJson = FirebaseHybridAIManager.compactRollingState(
            keywords = "medicine, doctor, patient.name@example.com",
            caregiverContext = "Call +91 9876543210 if chest pain starts",
            language = "English",
            facialTone = "URGENT",
            urgencyLevel = "CRITICAL",
            placeContext = "City Pharmacy Counter",
            recentUtterances = longHistory
        )

        val estimatedTokens = FirebaseHybridAIManager.estimateTokenCount(stateJson)
        assertTrue("Expected <= 150 tokens, got $estimatedTokens", estimatedTokens <= FirebaseHybridAIManager.MAX_ROLLING_STATE_TOKENS)
        assertFalse("Email PII must be scrubbed", stateJson.contains("patient.name@example.com"))
        assertFalse("Phone PII must be scrubbed", stateJson.contains("9876543210"))
        assertTrue(stateJson.contains("[REDACTED_EMAIL]"))
    }

    @Test
    fun parseSceneTilesJson_parsesStructuredJsonArrayAndObjectWrappers() {
        val rawJson = """
            ```json
            [
              {"id":"t1","label":"Blue inhaler","spokenPhrase":"Please hand me my blue inhaler."},
              {"id":"t2","label":"Water glass","spokenPhrase":"Could I have a sip of water?"},
              {"id":"t3","label":"Check dosage","spokenPhrase":"Did I already take two puffs?"},
              {"id":"t4","label":"Thank you","spokenPhrase":"Thank you for helping me."}
            ]
            ```
        """.trimIndent()

        val tiles = FirebaseHybridAIManager.parseSceneTilesJson(rawJson, "English")
        assertEquals(4, tiles.size)
        assertEquals("Blue inhaler", tiles[0].label)
        assertEquals("Please hand me my blue inhaler.", tiles[0].spokenPhrase)
    }

    @Test
    fun parseSceneTilesJson_returnsFallbackTilesOnMalformedInput() {
        val tiles = FirebaseHybridAIManager.parseSceneTilesJson("not valid json", "Hinglish")
        assertEquals(4, tiles.size)
        assertTrue(tiles[0].spokenPhrase.contains("dawai"))
    }

    @Test
    fun scrubSceneAndResolveClinicalContext_enforcesZeroBytePiiEgress() {
        val manager = FirebaseHybridAIManager.getInstance()
        val meta = manager.scrubSceneAndResolveClinicalContext(
            rawConceptOrText = "I have severe chest pain, email test@clinic.org",
            smilingProbability = 0.10f
        )
        assertEquals("CRITICAL", meta["urgencyLevel"])
        assertEquals("URGENT", meta["facialTone"])
        assertEquals("ONLY_ON_DEVICE", meta["inferenceMode"])
        assertEquals(0, meta["piiBytesEgress"])
        assertFalse((meta["scrubbedConcept"] as String).contains("test@clinic.org"))
    }

    @Test
    fun prepareTtsAudioPayload_wrapsRawPcmWithValidWavHeaderAndPreservesMp3() {
        val rawPcm = byteArrayOf(1, 2, 3, 4, 5, 6, 7, 8)
        val (wavExt, wavBytes) = FirebaseHybridAIManager.prepareTtsAudioPayload(rawPcm, "audio/L16;codec=pcm;rate=24000")
        assertEquals("wav", wavExt)
        assertEquals(44 + rawPcm.size, wavBytes.size)
        assertEquals("RIFF", String(wavBytes, 0, 4, Charsets.US_ASCII))
        assertEquals("WAVE", String(wavBytes, 8, 4, Charsets.US_ASCII))

        val (mp3Ext, mp3Bytes) = FirebaseHybridAIManager.prepareTtsAudioPayload(rawPcm, "audio/mpeg")
        assertEquals("mp3", mp3Ext)
        assertEquals(rawPcm.size, mp3Bytes.size)

        // Already-framed WAV should not be double-wrapped
        val (alreadyWavExt, alreadyWavBytes) = FirebaseHybridAIManager.prepareTtsAudioPayload(wavBytes, "audio/wav")
        assertEquals("wav", alreadyWavExt)
        assertEquals(wavBytes.size, alreadyWavBytes.size)
    }

    @Test
    fun resolveConfidenceEscalationTau_prefersValidTauFallsBackToLegacyAndDefault() {
        assertEquals(0.86, FirebaseHybridAIManager.resolveConfidenceEscalationTau(0.86, 0.72), 1e-6)
        assertEquals(1.0, FirebaseHybridAIManager.resolveConfidenceEscalationTau(1.0, 0.72), 1e-6)
        assertEquals(0.72, FirebaseHybridAIManager.resolveConfidenceEscalationTau(0.0, 0.72), 1e-6)
        assertEquals(0.72, FirebaseHybridAIManager.resolveConfidenceEscalationTau(-0.2, 0.72), 1e-6)
        assertEquals(0.72, FirebaseHybridAIManager.resolveConfidenceEscalationTau(1.25, 0.72), 1e-6)
        assertEquals(0.72, FirebaseHybridAIManager.resolveConfidenceEscalationTau(Double.NaN, 0.72), 1e-6)
        assertEquals(0.78, FirebaseHybridAIManager.resolveConfidenceEscalationTau(0.0, 0.0), 1e-6)
        assertEquals(0.78, FirebaseHybridAIManager.resolveConfidenceEscalationTau(Double.NaN, -1.0), 1e-6)
        assertEquals(0.65, FirebaseHybridAIManager.resolveConfidenceEscalationTau(Double.NaN, 1.5, 0.65), 1e-6)
        assertEquals(0.78, FirebaseHybridAIManager.getInstance().resolveConfidenceThreshold(), 1e-6)
    }
}
