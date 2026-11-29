import React from "react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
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
          eyebrow="Multimodal Edge Vision"
          title="4-Mode Router & Scene Lab"
          subtitle="Run any Firebase AI Logic InferenceMode directly, inspect M-01 local PII scrubbing on normalized JPEG frames, and voice context-grounded AAC tiles."
          align="start"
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
