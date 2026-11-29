import React, { useState } from "react";
import {
  Cloud,
  Cpu,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff
} from "lucide-react";
import { useVoxBridge } from "@/context/VoxBridgeContext";

export const WorkbenchControlStrip: React.FC = () => {
  const {
    roomInput,
    setRoomInput,
    handleRoomCodeCommit,
    authUid,
    appCheckStatus,
    remoteConfig,
    replayMode,
    handleSelectReplayMode,
    nanoAvailability,
    engineReady,
    engineProgress,
    engineStageLabel,
    isActivatingEngine,
    handleActivateEngineClick,
    showDiagnosticsModal,
    setShowDiagnosticsModal,
    debugTokenInput,
    setDebugTokenInput
  } = useVoxBridge();

  const [tokenSavedNotice, setTokenSavedNotice] = useState<string>("");

  const handleApplyDebugToken = () => {
    if (typeof window === "undefined") return;
    const tokenValue = debugTokenInput.trim() || "true";
    window.localStorage.setItem("voxbridge_appcheck_debug", tokenValue);
    setTokenSavedNotice(
      "App Check debug token saved to localStorage — reloading page so App Check initializes with the new token..."
    );
    try {
      window.location.reload();
    } catch {
      // jsdom does not implement navigation reload
    }
  };

  return (
    <section
      aria-label="Workbench session and hybrid engine controls"
      className="card-s mb-6 overflow-hidden border-[var(--hairline-strong)] bg-[var(--card)]"
    >
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2.5 text-[11px] text-[var(--ink-3)]">
          <span>
            <strong className="text-[var(--ink-2)]">Device Pairing:</strong> Enter the 6-char Room Code shown on the Android app (default{" "}
            <code className="font-mono text-[var(--indigo-800)]">VOX26A</code>) to sync live.
          </span>
          <span>
            <strong className="text-[var(--ink-2)]">Judge Simulator:</strong> Toggle{" "}
            <em>Offline Airplane</em> or <em>Force ON_DEVICE / IN_CLOUD</em> to inspect hybrid routing without turning off Wi-Fi.
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-12">
          {/* 6-Char Room Code Pairing */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleRoomCodeCommit}
              className="flex items-center gap-2 rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3 py-2"
            >
              <Smartphone className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
              <label
                htmlFor="room-code-input"
                className="t-mono text-[11px] text-[var(--ink-3)]"
              >
                Room:
              </label>
              <input
                id="room-code-input"
                aria-label="6-character room code"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-20 bg-transparent font-mono text-sm font-bold uppercase text-[var(--indigo-800)] focus:outline-none"
              />
              <button
                type="submit"
                className="ml-auto cursor-pointer rounded-lg border border-[var(--hairline-strong)] bg-[var(--card)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--indigo-300)] hover:text-[var(--indigo-800)]"
              >
                Sync
              </button>
            </form>
          </div>

          {/* Explicit User-Gesture Gemini Nano 4 Engine Activation */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:col-span-5">
            <button
              type="button"
              onClick={handleActivateEngineClick}
              disabled={isActivatingEngine}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                engineReady
                  ? "border-[var(--green-200)] bg-[var(--green-50)] text-[var(--green-600)]"
                  : "border-[var(--indigo-800)] bg-[var(--indigo-800)] text-white dark:text-[#141418] hover:bg-[var(--indigo-900)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {engineReady
                  ? "On-Device Gemini Nano 4 Warm (100%)"
                  : isActivatingEngine
                  ? `Warming Nano 4 (${engineProgress}%)...`
                  : "Activate On-Device Gemini Nano 4 Engine"}
              </span>
            </button>

            <div className="min-w-[120px] flex-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-3)]">
                <div
                  className="h-full rounded-full bg-[var(--orange)] transition-all duration-200"
                  style={{ width: `${engineReady ? 100 : engineProgress}%` }}
                />
              </div>
              <p
                className="mt-1 truncate text-[11px] text-[var(--ink-3)]"
                title={engineStageLabel}
              >
                {engineStageLabel}
              </p>
            </div>
          </div>

          {/* 4-Mode Replay Bar + AppCheck & Config Drawer Trigger */}
          <div className="flex flex-wrap items-center justify-start gap-1.5 lg:col-span-4 lg:justify-end">
            {(
              [
                { id: "LIVE_AUTO", label: "Auto Hybrid", icon: Radio },
                {
                  id: "SIMULATE_OFFLINE",
                  label: "Offline Airplane",
                  icon: WifiOff
                },
                { id: "FORCE_ON_DEVICE", label: "Force ON_DEVICE", icon: Cpu },
                { id: "FORCE_IN_CLOUD", label: "Force IN_CLOUD", icon: Cloud }
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = replayMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectReplayMode(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 font-mono text-[11px] transition ${
                    active
                      ? "border-[var(--indigo-300)] bg-[var(--indigo-100)] font-semibold text-[var(--indigo-900)]"
                      : "border-[var(--hairline-strong)] bg-[var(--bg-2)] text-[var(--ink-2)] hover:bg-[var(--bg-3)]"
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowDiagnosticsModal((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--card)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--ink-2)] transition hover:border-[var(--indigo-300)] hover:text-[var(--indigo-800)]"
              title="App Check, Remote Config & Chrome 139 Flags Inspector"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--indigo-600)]" />
              <span>AppCheck &amp; Config</span>
            </button>
          </div>
        </div>

        {/* Collapsible App Check, Remote Config & Chrome 139 Flags Panel */}
        {showDiagnosticsModal && (
          <div className="hairline-t grid grid-cols-1 gap-4 pt-4 text-xs md:grid-cols-3">
            <div className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3.5">
              <h2 className="mb-1.5 flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <ShieldCheck className="h-4 w-4 text-[var(--indigo-600)]" />{" "}
                Firebase App Check &amp; Auth
              </h2>
              <p className="mb-1 text-[var(--ink-3)]">
                Status:{" "}
                <span className="font-mono text-[var(--ink)]">
                  {appCheckStatus}
                </span>
              </p>
              <p className="mb-2.5 text-[var(--ink-3)]">
                Auth UID:{" "}
                <code className="font-mono text-[var(--indigo-800)]">
                  {authUid}
                </code>{" "}
                ·{" "}
                <code className="font-mono text-[var(--ink-2)]">
                  useLimitedUseAppCheckTokens: true
                </code>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Optional evaluator debug token..."
                  value={debugTokenInput}
                  onChange={(e) => setDebugTokenInput(e.target.value)}
                  className="flex-1 rounded-lg border border-[var(--hairline-strong)] bg-[var(--card)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyDebugToken}
                  className="cursor-pointer rounded-lg bg-[var(--indigo-800)] px-3 py-1.5 font-semibold text-white dark:text-[#141418] transition hover:bg-[var(--indigo-900)]"
                >
                  Apply Debug Token
                </button>
              </div>
              {tokenSavedNotice && (
                <p
                  role="status"
                  className="mt-2 font-mono text-[11px] text-[var(--orange-700)]"
                >
                  {tokenSavedNotice}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3.5 font-mono">
              <h2 className="mb-1.5 font-sans font-semibold text-[var(--ink)]">
                Firebase Remote Config (Dec 1 Safe Models)
              </h2>
              <ul className="space-y-1 text-[11px] text-[var(--ink-2)]">
                <li>
                  active_cloud_model:{" "}
                  <span className="font-semibold text-[var(--indigo-800)]">
                    {remoteConfig.active_cloud_model}
                  </span>
                </li>
                <li>
                  fallback_cloud_model:{" "}
                  <span className="font-semibold text-[var(--indigo-800)]">
                    {remoteConfig.fallback_cloud_model}
                  </span>
                </li>
                <li>
                  reasoning_cloud_model:{" "}
                  <span className="font-semibold text-[var(--indigo-800)]">
                    {remoteConfig.reasoning_cloud_model}
                  </span>
                </li>
                <li>
                  tts_cloud_model:{" "}
                  <span className="font-semibold text-[var(--indigo-800)]">
                    {remoteConfig.tts_cloud_model}
                  </span>
                </li>
                <li>
                  confidence_threshold: {remoteConfig.confidence_threshold} ·
                  Zero legacy 2.5 model strings
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3.5">
              <h2 className="mb-1.5 font-semibold text-[var(--ink)]">
                Chrome 139+ Built-in AI Flags Reference
              </h2>
              <p className="text-[11px] leading-relaxed text-[var(--ink-3)]">
                1.{" "}
                <code className="font-mono text-[var(--ink-2)]">
                  chrome://flags/#optimization-guide-on-device-model
                </code>{" "}
                →{" "}
                <span className="font-medium text-[var(--ink)]">
                  Enabled BypassPerfRequirement
                </span>
                <br />
                2.{" "}
                <code className="font-mono text-[var(--ink-2)]">
                  chrome://flags/#prompt-api-for-gemini-nano-multimodal-input
                </code>{" "}
                →{" "}
                <span className="font-medium text-[var(--ink)]">Enabled</span>
                <br />
                Status:{" "}
                <span className="font-medium text-[var(--indigo-800)]">
                  {nanoAvailability.statusText}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
