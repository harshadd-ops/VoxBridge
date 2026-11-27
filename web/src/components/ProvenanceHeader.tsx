import React, { useState } from "react";
import {
  AlertTriangle,
  Cloud,
  Cpu,
  Database,
  Lock,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
  Zap
} from "lucide-react";
import type { VoxBridgeRemoteConfig } from "../lib/firebase";
import type {
  ChromeNanoAvailabilityReport,
  ReplayOverrideMode
} from "../lib/hybridAi";
import type { InferenceSourceType } from "../lib/sync";

export interface FinopsMetricsSummary {
  offloadPct: number;
  p50Latency: number;
  totalSavedUsd: string;
  totalCalls: number;
}

export interface ProvenanceHeaderProps {
  roomInput: string;
  onRoomInputChange: (val: string) => void;
  onRoomCodeCommit: (e: React.FormEvent) => void;
  authUid: string;
  appCheckStatus: string;
  remoteConfig: VoxBridgeRemoteConfig;
  nanoAvailability: ChromeNanoAvailabilityReport;
  engineReady: boolean;
  engineProgress: number;
  engineStageLabel: string;
  isActivatingEngine: boolean;
  onActivateEngineClick: () => void;
  lastSource: InferenceSourceType;
  lastLatencyMs: number;
  lastModelLabel: string;
  lastIsFallback: boolean;
  lastFallbackReason?: string;
  lastIsSimulatedReplay: boolean;
  finopsMetrics: FinopsMetricsSummary;
  replayMode: ReplayOverrideMode;
  onSelectReplayMode: (mode: ReplayOverrideMode) => void;
  showDiagnosticsModal: boolean;
  onToggleDiagnosticsModal: () => void;
  debugTokenInput: string;
  onDebugTokenInputChange: (val: string) => void;
}

export function ProvenanceHeader({
  roomInput,
  onRoomInputChange,
  onRoomCodeCommit,
  authUid,
  appCheckStatus,
  remoteConfig,
  nanoAvailability,
  engineReady,
  engineProgress,
  engineStageLabel,
  isActivatingEngine,
  onActivateEngineClick,
  lastSource,
  lastLatencyMs,
  lastModelLabel,
  lastIsFallback,
  lastFallbackReason,
  lastIsSimulatedReplay,
  finopsMetrics,
  replayMode,
  onSelectReplayMode,
  showDiagnosticsModal,
  onToggleDiagnosticsModal,
  debugTokenInput,
  onDebugTokenInputChange
}: ProvenanceHeaderProps) {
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

  const pillClasses = lastIsFallback
    ? "bg-amber-950/60 border-amber-500/60 text-amber-200"
    : lastSource === "ON_DEVICE"
    ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-200"
    : "bg-sky-950/60 border-sky-500/50 text-sky-200";

  const dotClasses = lastIsFallback
    ? "bg-amber-400 shadow-[0_0_8px_#fbbf24]"
    : lastSource === "ON_DEVICE"
    ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
    : "bg-sky-400 shadow-[0_0_8px_#38bdf8]";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-col gap-3">
        {/* Top Row: Brand + Live Provenance Pill + Room Sync Code */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
              VB
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-100">
                  VoxBridge
                </h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-emerald-300 border border-slate-700">
                  Chrome 139+ SLP &amp; Caregiver Workbench
                </span>
                <span className="hidden sm:inline-flex text-xs font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/30">
                  #BuildHybridAI 2026
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Split-Brain Hybrid AAC &amp; Neuro-Rehab · Synced with Android{" "}
                <code className="text-slate-300">com.vakyam.app</code> via Cloud Firestore Offline Persistence
              </p>
            </div>
          </div>

          {/* Live Inference Source Provenance Pill */}
          <div
            data-testid="live-provenance-pill"
            title={lastFallbackReason || lastModelLabel}
            className={`flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-lg border font-mono text-xs sm:text-sm transition-colors ${pillClasses}`}
          >
            <span className={`w-2.5 h-2.5 rounded-full ${dotClasses}`} />
            <span className="font-semibold">
              {lastIsFallback ? (
                <span className="inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  🟡 DEMO_FALLBACK · {lastModelLabel}
                </span>
              ) : lastIsSimulatedReplay ? (
                <span>
                  {lastSource === "ON_DEVICE" ? "🟢 ON_DEVICE" : "🔵 IN_CLOUD"} · REPLAY_SIMULATED ·{" "}
                  {lastModelLabel}
                </span>
              ) : lastSource === "ON_DEVICE" ? (
                `🟢 ON_DEVICE · ${lastModelLabel}`
              ) : (
                `🔵 IN_CLOUD · ${lastModelLabel}`
              )}
            </span>
            <span className="text-slate-400">·</span>
            <span>{lastLatencyMs}ms</span>
            <span className="text-slate-400">·</span>
            <span className="text-emerald-300 font-semibold">
              {lastIsFallback
                ? "Fallback Active"
                : lastSource === "ON_DEVICE"
                ? "$0.00"
                : "Cloud Call"}
            </span>
            <span className="text-slate-400">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Lock className="w-3.5 h-3.5" /> 0B Raw PII
            </span>
          </div>

          {/* 6-Char Room Code Pairing & Diagnostics Button */}
          <div className="flex items-center gap-2">
            <form
              onSubmit={onRoomCodeCommit}
              className="flex items-center bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 gap-2"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <label htmlFor="room-code-input" className="text-xs text-slate-400">
                Room:
              </label>
              <input
                id="room-code-input"
                aria-label="6-character room code"
                value={roomInput}
                onChange={(e) => onRoomInputChange(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-20 bg-transparent font-mono text-sm font-bold text-emerald-300 focus:outline-none uppercase"
              />
              <button
                type="submit"
                className="text-xs px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 cursor-pointer"
              >
                Sync
              </button>
            </form>

            <button
              type="button"
              onClick={onToggleDiagnosticsModal}
              className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 flex items-center gap-1.5 cursor-pointer"
              title="App Check, Remote Config & Chrome 139 Flags Inspector"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden md:inline">AppCheck &amp; Config</span>
            </button>
          </div>
        </div>

        {/* Second Row: FinOps Metrics + Explicit User-Gesture Nano 4 Init + Replay Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center pt-1 border-t border-slate-800/80">
          {/* FinOps KPI Strip (Honest values computed strictly from telemetryEvents) */}
          <div className="lg:col-span-4 flex flex-wrap items-center gap-2 text-xs font-mono">
            <div className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Offload:</span>
              <span className="text-emerald-300 font-semibold">
                {finopsMetrics.offloadPct}% Local
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400">p50:</span>
              <span className="text-slate-100 font-semibold">
                {finopsMetrics.p50Latency}ms
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-slate-400">Saved:</span>
              <span className="text-emerald-300 font-semibold">
                ${finopsMetrics.totalSavedUsd}
              </span>
            </div>
          </div>

          {/* User-Gesture `initializeDeviceModel()` Button + Progress Bar */}
          <div className="lg:col-span-4 flex items-center gap-2">
            <button
              type="button"
              onClick={onActivateEngineClick}
              disabled={isActivatingEngine}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border transition cursor-pointer shrink-0 ${
                engineReady
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-200"
                  : "bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-slate-950 font-bold"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {engineReady
                ? "On-Device Gemini Nano 4 Warm (100%)"
                : isActivatingEngine
                ? `Warming Nano 4 (${engineProgress}%)...`
                : "Activate On-Device Gemini Nano 4 Engine"}
            </button>
            <div className="flex-1 min-w-[110px]">
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${engineReady ? 100 : engineProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5" title={engineStageLabel}>
                {engineStageLabel}
              </p>
            </div>
          </div>

          {/* Simulated Offline / Online & 4-Mode Replay Bar */}
          <div className="lg:col-span-4 flex flex-wrap items-center justify-end gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1">
              Replay Bar:
            </span>
            {(
              [
                { id: "LIVE_AUTO", label: "Auto Hybrid", icon: Radio },
                { id: "SIMULATE_OFFLINE", label: "Offline Airplane", icon: WifiOff },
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
                  onClick={() => onSelectReplayMode(item.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border transition cursor-pointer ${
                    active
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold"
                      : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Collapsible App Check, Remote Config & Chrome 139 Flags Inspector */}
      {showDiagnosticsModal && (
        <div className="border-t border-slate-800 bg-slate-900/95 px-4 py-3 text-xs">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <h2 className="font-semibold text-emerald-300 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Firebase App Check &amp; Auth
              </h2>
              <p className="text-slate-400 mb-1">
                Status: <span className="text-slate-200 font-mono">{appCheckStatus}</span>
              </p>
              <p className="text-slate-400 mb-2">
                Auth UID: <code className="text-emerald-300">{authUid}</code> ·{" "}
                <code className="text-slate-300">useLimitedUseAppCheckTokens: true</code>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Optional evaluator debug token..."
                  value={debugTokenInput}
                  onChange={(e) => onDebugTokenInputChange(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleApplyDebugToken}
                  className="px-2.5 py-1 rounded bg-emerald-600 text-slate-950 font-semibold cursor-pointer"
                >
                  Apply Debug Token
                </button>
              </div>
              {tokenSavedNotice && (
                <p role="status" className="text-[11px] text-amber-300 mt-1.5 font-mono">
                  {tokenSavedNotice}
                </p>
              )}
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono">
              <h2 className="font-semibold text-sky-300 mb-1 font-sans">
                Firebase Remote Config (Dec 1 Safe Models)
              </h2>
              <ul className="space-y-0.5 text-[11px] text-slate-300">
                <li>
                  active_cloud_model:{" "}
                  <span className="text-emerald-300">
                    {remoteConfig.active_cloud_model}
                  </span>
                </li>
                <li>
                  fallback_cloud_model:{" "}
                  <span className="text-emerald-300">
                    {remoteConfig.fallback_cloud_model}
                  </span>
                </li>
                <li>
                  reasoning_cloud_model:{" "}
                  <span className="text-emerald-300">
                    {remoteConfig.reasoning_cloud_model}
                  </span>
                </li>
                <li>
                  tts_cloud_model:{" "}
                  <span className="text-emerald-300">
                    {remoteConfig.tts_cloud_model}
                  </span>
                </li>
                <li>
                  confidence_threshold: {remoteConfig.confidence_threshold} · Zero
                  legacy 2.5 model strings
                </li>
              </ul>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <h2 className="font-semibold text-amber-300 mb-1">
                Chrome 139+ Built-in AI Flags Reference
              </h2>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                1. <code>chrome://flags/#optimization-guide-on-device-model</code> →{" "}
                <span className="text-slate-200">Enabled BypassPerfRequirement</span>
                <br />
                2. <code>chrome://flags/#prompt-api-for-gemini-nano-multimodal-input</code> →{" "}
                <span className="text-slate-200">Enabled</span>
                <br />
                Status: <span className="text-emerald-300">{nanoAvailability.statusText}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
