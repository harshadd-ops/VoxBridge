import React from "react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
import { JudgeGuideBanner } from "@/components/layout/JudgeGuideBanner";
import { SectionHeader } from "@/components/layout/Section";
import { FourModeRouterDeck } from "@/components/FourModeRouterDeck";
import { MultimodalScenePanel } from "@/components/MultimodalScenePanel";

export function SceneLabPage() {
  const {
    roomCode,
    activeScene,
    sceneJpegUrl,
    sceneJpegBytes,
    activeLanguage,
    setActiveLanguage,
    handleSelectSampleScene,
    vaultReport,
    activeTiles,
    selectedTileId,
    handleSpeakAndSyncTile,
    isRunningInference,
    lastSource,
    lastIsFallback,
    multilingualResult,
    groundedResult,
    utterances,
    lexicon,
    typingTrials,
    lastOperationText,
    compactedStatePreview,
    handleTriggerSpecificMode
  } = useVoxBridge();

  return (
    <div className="pt-36 pb-16 md:pt-40">
      <div className="container-x flex flex-col gap-6">
        <SectionHeader
          id="scene-lab-heading"
          eyebrow="Step 01 · Multimodal Edge Vision"
          title="4-Mode Router & Scene Lab"
          subtitle="See how VoxBridge turns a patient's rear-camera photo into 4 spoken phrases on-device—and escalates to Cloud only for Maps context or Indian-language speech."
          align="start"
        />

        <JudgeGuideBanner
          stepNumber="STEP 01 OF 04"
          roleLabel="Demonstrates Firebase AI Logic 4-Mode Hybrid Routing"
          summary="Normally the Android phone snaps a photo with its rear camera. On this website, we pre-loaded 4 clinical scenes so you can test all 4 AI modes from any laptop in one click."
          steps={[
            { step: "01", label: "Pick a scene below (e.g., Pharmacy Counter or Hospital Triage) to generate a live JPEG frame." },
            { step: "02", label: "Click M-01 / M-02 (On-Device $0) or M-03 / M-04 (Cloud Maps + TTS) and watch the green/blue status pill at the very top." },
            { step: "03", label: "Click any of the 4 predicted speech tiles to hear it spoken aloud and sync it to Caregiver Loop." }
          ]}
          nextRoute={{ to: "/caregiver", label: "Next: Step 02 Caregiver Loop" }}
        />

        <WorkbenchControlStrip />

        <FourModeRouterDeck
          lastOperationText={lastOperationText}
          compactedStateLength={compactedStatePreview.length}
          onTriggerMode={handleTriggerSpecificMode}
        />

        <MultimodalScenePanel
          roomCode={roomCode}
          activeScene={activeScene}
          sceneJpegUrl={sceneJpegUrl}
          sceneJpegBytes={sceneJpegBytes}
          activeLanguage={activeLanguage}
          onChangeLanguage={setActiveLanguage}
          onSelectSampleScene={handleSelectSampleScene}
          vaultReport={vaultReport}
          activeTiles={activeTiles}
          selectedTileId={selectedTileId}
          onSpeakAndSyncTile={handleSpeakAndSyncTile}
          isRunningInference={isRunningInference}
          lastSource={lastSource}
          lastIsFallback={lastIsFallback}
          multilingualResult={multilingualResult}
          groundedResult={groundedResult}
          utterances={utterances}
          lexicon={lexicon}
          typingTrials={typingTrials}
        />
      </div>
    </div>
  );
}
