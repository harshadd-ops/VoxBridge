package com.demo.opencv.AI

import org.junit.Assert.assertEquals
import org.junit.Test

class ClinicalContextHelperTest {

    @Test
    fun resolveFacialTone_returnsUrgent_whenUrgencyIsCriticalRegardlessOfSmile() {
        assertEquals("URGENT", ClinicalContextHelper.resolveFacialTone(null, "CRITICAL"))
        assertEquals("URGENT", ClinicalContextHelper.resolveFacialTone(0.95f, "critical"))
        assertEquals("URGENT", ClinicalContextHelper.resolveFacialTone(0.10f, "Critical"))
    }

    @Test
    fun resolveFacialTone_returnsWarm_whenSmilingAtOrAboveThresholdAndNotCritical() {
        assertEquals("WARM", ClinicalContextHelper.resolveFacialTone(0.60f, "NORMAL"))
        assertEquals("WARM", ClinicalContextHelper.resolveFacialTone(0.85f, "ELEVATED"))
        assertEquals("WARM", ClinicalContextHelper.resolveFacialTone(0.75f, null))
        assertEquals("WARM", ClinicalContextHelper.resolveFacialTone(0.60f))
    }

    @Test
    fun resolveFacialTone_returnsCalm_whenSmileBelowThresholdOrNullAndNotCritical() {
        assertEquals("CALM", ClinicalContextHelper.resolveFacialTone())
        assertEquals("CALM", ClinicalContextHelper.resolveFacialTone(null, null))
        assertEquals("CALM", ClinicalContextHelper.resolveFacialTone(0.59f, "NORMAL"))
        assertEquals("CALM", ClinicalContextHelper.resolveFacialTone(0.0f, "ELEVATED"))
    }

    @Test
    fun detectUrgencyLevel_returnsNormal_forNullEmptyOrRoutineSentences() {
        assertEquals("NORMAL", ClinicalContextHelper.detectUrgencyLevel(null))
        assertEquals("NORMAL", ClinicalContextHelper.detectUrgencyLevel(""))
        assertEquals("NORMAL", ClinicalContextHelper.detectUrgencyLevel("   "))
        assertEquals("NORMAL", ClinicalContextHelper.detectUrgencyLevel("Good morning, how are you today?"))
        assertEquals("NORMAL", ClinicalContextHelper.detectUrgencyLevel("Mera naam Aarav hai"))
    }

    @Test
    fun detectUrgencyLevel_returnsCritical_forEnglishAndHinglishCriticalKeywords() {
        assertEquals("CRITICAL", ClinicalContextHelper.detectUrgencyLevel("I have severe chest pain"))
        assertEquals("CRITICAL", ClinicalContextHelper.detectUrgencyLevel("Please call the doctor right now!"))
        assertEquals("CRITICAL", ClinicalContextHelper.detectUrgencyLevel("Mujhe bahut dard ho raha hai"))
        assertEquals("CRITICAL", ClinicalContextHelper.detectUrgencyLevel("Saans lene mein takleef hai, jaldi aspatal chalo"))
        assertEquals("CRITICAL", ClinicalContextHelper.detectUrgencyLevel("Need my medicine pill immediately"))
    }

    @Test
    fun detectUrgencyLevel_returnsElevated_forEnglishAndHinglishElevatedKeywords() {
        assertEquals("ELEVATED", ClinicalContextHelper.detectUrgencyLevel("I need some water please"))
        assertEquals("ELEVATED", ClinicalContextHelper.detectUrgencyLevel("Mujhe thoda paani aur khana chahiye"))
        assertEquals("ELEVATED", ClinicalContextHelper.detectUrgencyLevel("I am feeling cold and tired"))
        assertEquals("ELEVATED", ClinicalContextHelper.detectUrgencyLevel("Mujhe bhookh lagi hai aur aaram karna hai"))
    }

    @Test
    fun detectUrgencyLevel_prioritizesCriticalOverElevated_andRespectsWordBoundaries() {
        assertEquals(
            "CRITICAL",
            ClinicalContextHelper.detectUrgencyLevel("I want water because I have chest pain")
        )
        // Substring words like "therapist" or "sweat" must not falsely trigger "rest" or "eat"
        assertEquals(
            "NORMAL",
            ClinicalContextHelper.detectUrgencyLevel("The speech therapist saw me today")
        )
    }
}
