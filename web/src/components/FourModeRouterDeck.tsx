import React from "react";
import { Globe, Layers, Lock, MapPin, Zap } from "lucide-react";

export interface FourModeRouterDeckProps {
  lastOperationText: string;
  compactedStateLength: number;
  onTriggerMode: (modeId: "M-01" | "M-02" | "M-03" | "M-04") => void;
}

export function FourModeRouterDeck({
  lastOperationText,
  compactedStateLength,
  onTriggerMode
}: FourModeRouterDeckProps) {
  return (
    <section
      aria-label="4-Mode Firebase AI Logic Router Deck"
      className="bg-[#111827] border border-slate-800 rounded-xl p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            4-Mode Firebase AI Logic Split-Brain Router (Stateless Single-Turn{" "}
            <code className="text-emerald-300">generateContent()</code>)
          </h2>
          <p className="text-xs text-slate-400">
            Click any mode below to test its cached `GenerativeModel` instance directly and inspect live provenance in the HUD. Last operation:{" "}
            <span className="text-emerald-300 font-mono">{lastOperationText}</span>
          </p>
        </div>
        <div className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded border border-slate-800">
          Compacted Rolling State (&le;150 tokens):{" "}
          <span className="text-emerald-300">{compactedStateLength} chars</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* M-01 ONLY_ON_DEVICE */}
        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-emerald-500/30 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                M-01 · ONLY_ON_DEVICE
              </span>
              <span className="text-emerald-400">0B Egress</span>
            </div>
            <h3 className="font-semibold text-sm text-slate-100">
              privacyVaultModel
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Scrubs faces/Rx labels &amp; classifies{" "}
              <code>smilingProbability</code> affect locally. Never falls back to cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-01")}
            className="mt-2 w-full py-2 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" /> Run M-01 Privacy Vault
          </button>
        </div>

        {/* M-02 PREFER_ON_DEVICE */}
        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-emerald-500/30 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                M-02 · PREFER_ON_DEVICE
              </span>
              <span className="text-emerald-400">&lt;140ms · $0.00</span>
            </div>
            <h3 className="font-semibold text-sm text-slate-100">
              edgeReflexModel
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Multimodal <code>image/jpeg</code> + text → 4 JSON AAC tiles &amp; 9,216-token SLP therapy board builder.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-02")}
            className="mt-2 w-full py-2 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" /> Run M-02 Edge Reflex
          </button>
        </div>

        {/* M-03 PREFER_IN_CLOUD */}
        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-sky-500/30 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 font-semibold">
                M-03 · PREFER_IN_CLOUD
              </span>
              <span className="text-sky-400">Indic + Offline Fallback</span>
            </div>
            <h3 className="font-semibold text-sm text-slate-100">
              multilingualResilientModel
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Hindi, Marathi, Spanish &amp; Finnish expansion via{" "}
              <code>gemini-3.8-flash</code> with offline Nano 4 fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-03")}
            className="mt-2 w-full py-2 px-3 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" /> Run M-03 Multilingual
          </button>
        </div>

        {/* M-04 ONLY_IN_CLOUD */}
        <div className="p-3.5 rounded-lg bg-slate-900/90 border border-amber-500/30 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
                M-04 · ONLY_IN_CLOUD
              </span>
              <span className="text-amber-300">Maps + Gemini TTS</span>
            </div>
            <h3 className="font-semibold text-sm text-slate-100">
              groundedOracleModel
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Google Maps Grounding + <code>gemini-3.8-flash-tts</code> expressive voice with Web Speech fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-04")}
            className="mt-2 w-full py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" /> Run M-04 Maps + TTS
          </button>
        </div>
      </div>
    </section>
  );
}
