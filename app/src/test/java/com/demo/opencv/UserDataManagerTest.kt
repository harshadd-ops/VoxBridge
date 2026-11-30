package com.demo.opencv

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class UserDataManagerTest {

    private lateinit var userDataManager: UserDataManager

    @Before
    fun setUp() {
        userDataManager = UserDataManager()
    }

    @Test
    fun testGazeIndexToStringValidIndices() {
        assertEquals("Straight", userDataManager.gazeIndexToString(0))
        assertEquals("Left", userDataManager.gazeIndexToString(1))
        assertEquals("Right", userDataManager.gazeIndexToString(2))
        assertEquals("Up", userDataManager.gazeIndexToString(3))
        assertEquals("Down", userDataManager.gazeIndexToString(4))
        assertEquals("Closed", userDataManager.gazeIndexToString(5))
        assertEquals("Left Up", userDataManager.gazeIndexToString(6))
        assertEquals("Right Up", userDataManager.gazeIndexToString(7))
    }

    @Test
    fun testGazeIndexToStringOutOfBounds() {
        assertEquals("Unknown (-1)", userDataManager.gazeIndexToString(-1))
        assertEquals("Unknown (8)", userDataManager.gazeIndexToString(8))
        assertEquals("Unknown (100)", userDataManager.gazeIndexToString(100))
    }

    @Test
    fun testDefaultTemplateArraysInitialized() {
        assertNotNull(userDataManager.leftEyeFileNames)
        assertEquals(6, userDataManager.leftEyeFileNames.size)
        assertNotNull(userDataManager.rightEyeFileNames)
        assertEquals(6, userDataManager.rightEyeFileNames.size)
    }

    @Test
    fun testRoomCodeGenerationAndValidation() {
        val code = userDataManager.roomCode
        assertNotNull(code)
        assertEquals(6, code.length)
        assertTrue(UserDataManager.isValidRoomCode(code))
        assertFalse(UserDataManager.isValidRoomCode("abc123"))
        assertFalse(UserDataManager.isValidRoomCode("ABC12"))
        assertFalse(UserDataManager.isValidRoomCode("ABC1234"))
        assertFalse(UserDataManager.isValidRoomCode(null))

        userDataManager.setRoomCode("vx2026")
        assertEquals("VX2026", userDataManager.roomCode)
    }

    @Test
    fun testRemoteConfigDefaultsMatchApprovedCloudModels() {
        val defaults = UserDataManager.buildRemoteConfigDefaults()
        assertEquals("gemini-3.8-flash", defaults["active_cloud_model"])
        assertEquals("gemini-3.5-flash-lite", defaults["fallback_cloud_model"])
        assertEquals("gemini-4-hydrogen", defaults["reasoning_cloud_model"])
        assertEquals("gemini-3.8-flash-tts", defaults["tts_cloud_model"])
        assertEquals(0.78, defaults["confidence_threshold"])
        assertEquals(0.78, defaults["confidence_escalation_tau"])
        assertEquals(false, defaults["force_on_device_only"])
    }
}
