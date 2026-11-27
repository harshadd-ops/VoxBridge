package com.demo.opencv.AI

import java.util.Locale

/**
 * Pure clinical context helper functions for VoxBridge.
 *
 * Maps on-device ML Kit facial expression telemetry (`smilingProb`) and patient utterance
 * urgency into clinical voice tone and urgency levels for hybrid on-device/cloud routing.
 */
object ClinicalContextHelper {

    internal val CRITICAL_KEYWORDS = setOf(
        "pain", "dard", "hospital", "aspatal", "emergency", "doctor",
        "pill", "pills", "dawai", "medicine", "breathing", "breath",
        "saans", "choking", "help", "bachao", "overheating", "unplug",
        "takleef", "chest", "blood", "khoon", "urgent", "jaldi"
    )

    internal val ELEVATED_KEYWORDS = setOf(
        "water", "paani", "pani", "bathroom", "washroom", "toilet",
        "susu", "hungry", "bhookh", "eat", "khana", "cold", "thanda",
        "hot", "garam", "scared", "dar", "uncomfortable", "tired",
        "thak", "sleep", "sona", "rest", "aaram"
    )

    /**
     * Maps ML Kit facial expression (`smilingProb`) and clinical urgency into a voice tone
     * ("URGENT", "WARM", or "CALM") that shapes expressive TTS and caregiver alerts.
     */
    @JvmStatic
    @JvmOverloads
    fun resolveFacialTone(smilingProb: Float? = null, urgencyLevel: String? = null): String {
        if (urgencyLevel?.equals("CRITICAL", ignoreCase = true) == true) {
            return "URGENT"
        }
        if (smilingProb != null && smilingProb >= 0.60f) {
            return "WARM"
        }
        return "CALM"
    }

    /**
     * Classifies the urgency of a patient utterance across English and Roman Hinglish.
     * Returns "CRITICAL", "ELEVATED", or "NORMAL".
     */
    @JvmStatic
    fun detectUrgencyLevel(sentence: String?): String {
        if (sentence.isNullOrBlank()) return "NORMAL"
        val tokens = sentence.lowercase(Locale.ROOT)
            .split(Regex("[^a-z0-9]+"))
            .filter { it.isNotEmpty() }
            .toSet()

        if (tokens.any { it in CRITICAL_KEYWORDS }) {
            return "CRITICAL"
        }
        if (tokens.any { it in ELEVATED_KEYWORDS }) {
            return "ELEVATED"
        }
        return "NORMAL"
    }
}
