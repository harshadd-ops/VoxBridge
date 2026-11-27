package com.demo.opencv.AI;

import android.content.Context;
import android.graphics.Bitmap;

import com.demo.opencv.sensors.PerformanceTier;

/**
 * Primary AI orchestrator for VoxBridge.
 *
 * Delegates hybrid on-device + cloud inference (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`,
 * `PREFER_IN_CLOUD`, `ONLY_IN_CLOUD`) to {@link FirebaseHybridAIManager} while preserving
 * deterministic offline fallback via {@link GemmaManager}.
 */
public class GeminiManager {
    private final GemmaManager gemmaManager = GemmaManager.getInstance();
    private final FirebaseHybridAIManager hybridAIManager = FirebaseHybridAIManager.getInstance();

    public void init(Context context) {
        hybridAIManager.init(context);
    }

    public void generate(String keywords, String context, String language) {
        hybridAIManager.generate(keywords, context, language);
    }

    public void generateContextWords(String context, String language) {
        hybridAIManager.generateContextWords(context, language);
    }

    public void setPerformanceTier(PerformanceTier tier) {
        hybridAIManager.setPerformanceTier(tier);
    }

    public void generateSceneTilesFromBitmap(
            Bitmap bitmap,
            String language,
            kotlin.jvm.functions.Function1<FirebaseHybridAIManager.HybridInferenceResult, kotlin.Unit> callback
    ) {
        hybridAIManager.generateSceneTilesFromBitmap(bitmap, language != null ? language : "English", callback);
    }

    public FirebaseHybridAIManager.HybridInferenceResult getLastHybridResult() {
        return hybridAIManager.getLastResult();
    }

    public FirebaseHybridAIManager getHybridAIManager() {
        return hybridAIManager;
    }

    public GemmaManager getGemmaManager() {
        return gemmaManager;
    }
}
