import React from "react";
import { Globe, Layers, Lock, MapPin, Zap } from "lucide-react";
import { CornerMotif } from "@/components/brand/Ornaments";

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
      className="card-s surface-lg p-5 md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <h2 className="t-title flex items-center gap-2 text-ink">
            <Layers className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
            <span>
              4-Mode Firebase AI Logic Split-Brain Router (Stateless Single-Turn{" "}
              <code className="t-mono rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[var(--indigo-800)]">
                generateContent()
              </code>
              )
            </span>
          </h2>
          <p className="t-caption mt-1.5">
            Click any mode below to test its cached <code className="t-mono">GenerativeModel</code>{" "}
            instance directly and inspect live provenance in the HUD. Last operation:{" "}
            <span className="t-mono font-medium text-[var(--indigo-800)]">{lastOperationText}</span>
          </p>
        </div>
        <div className="chip-s chip-neutral t-mono shrink-0">
          Compacted Rolling State (&le;150 tokens):{" "}
          <span className="font-semibold text-[var(--indigo-800)]">{compactedStateLength} chars</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* M-01 ONLY_ON_DEVICE */}
        <div className="card-s is-interactive group relative flex flex-col justify-between gap-3 overflow-hidden p-4">
          <CornerMotif variant={0} />
          <div className="relative z-10 pr-6">
            <div className="mb-2.5 flex flex-col items-start gap-1.5 font-mono text-[11px]">
              <span className="whitespace-nowrap rounded-full border border-[var(--green-200)] bg-[var(--green-50)] px-2.5 py-0.5 font-semibold text-[var(--green-600)]">
                M-01 · ONLY_ON_DEVICE
              </span>
              <span className="font-semibold text-[var(--green-600)]">0B Egress</span>
            </div>
            <h3 className="text-sm font-semibold text-ink">1. Privacy Scrubbing (privacyVaultModel)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-3)]">
              Scrubs faces/Rx labels &amp; classifies{" "}
              <code className="t-mono text-[var(--ink-2)]">smilingProbability</code> affect locally.
              Never falls back to cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-01")}
            className="relative z-10 mt-1 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--green-200)] bg-[var(--green-50)] px-3 py-2 text-xs font-semibold text-[var(--green-600)] transition-colors hover:brightness-95"
          >
            <Lock className="h-3.5 w-3.5" /> Run M-01 Privacy Vault
          </button>
        </div>

        {/* M-02 PREFER_ON_DEVICE */}
        <div className="card-s card-featured is-interactive group relative flex flex-col justify-between gap-3 overflow-hidden p-4">
          <CornerMotif variant={1} featured />
          <div className="relative z-10 pr-6">
            <div className="mb-2.5 flex flex-col items-start gap-1.5 font-mono text-[11px]">
              <span className="whitespace-nowrap rounded-full border border-[var(--green-200)] bg-[var(--green-50)] px-2.5 py-0.5 font-semibold text-[var(--green-600)]">
                M-02 · PREFER_ON_DEVICE
              </span>
              <span className="font-semibold text-[var(--green-600)]">&lt;140ms · $0.00</span>
            </div>
            <h3 className="text-sm font-semibold text-ink">2. Instant 4-Tile Reflex (edgeReflexModel)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-2)]">
              Multimodal <code className="t-mono text-ink">image/jpeg</code> + text → 4 JSON AAC tiles
              &amp; 9,216-token SLP therapy board builder.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-02")}
            className="relative z-10 mt-1 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--orange)] px-3 py-2 text-xs font-semibold text-[#1D1D1F] shadow-xs transition-all hover:brightness-95"
          >
            <Zap className="h-3.5 w-3.5" /> Run M-02 Edge Reflex
          </button>
        </div>

        {/* M-03 PREFER_IN_CLOUD */}
        <div className="card-s is-interactive group relative flex flex-col justify-between gap-3 overflow-hidden p-4">
          <CornerMotif variant={2} />
          <div className="relative z-10 pr-6">
            <div className="mb-2.5 flex flex-col items-start gap-1.5 font-mono text-[11px]">
              <span className="whitespace-nowrap rounded-full border border-[var(--indigo-200)] bg-[var(--indigo-50)] px-2.5 py-0.5 font-semibold text-[var(--indigo-800)]">
                M-03 · PREFER_IN_CLOUD
              </span>
              <span className="font-semibold text-[var(--indigo-800)]">Indic + Fallback</span>
            </div>
            <h3 className="text-sm font-semibold text-ink">3. Multilingual Speech (multilingualResilientModel)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-3)]">
              Hindi, Marathi, Spanish &amp; Finnish expansion via{" "}
              <code className="t-mono text-[var(--ink-2)]">gemini-3.8-flash</code> with offline Nano 4
              fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-03")}
            className="relative z-10 mt-1 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--indigo-200)] bg-[var(--indigo-50)] px-3 py-2 text-xs font-semibold text-[var(--indigo-800)] transition-colors hover:bg-[var(--indigo-100)]"
          >
            <Globe className="h-3.5 w-3.5" /> Run M-03 Multilingual
          </button>
        </div>

        {/* M-04 ONLY_IN_CLOUD */}
        <div className="card-s is-interactive group relative flex flex-col justify-between gap-3 overflow-hidden p-4">
          <CornerMotif variant={4} />
          <div className="relative z-10 pr-6">
            <div className="mb-2.5 flex flex-col items-start gap-1.5 font-mono text-[11px]">
              <span className="whitespace-nowrap rounded-full border border-[var(--yellow-200)] bg-[var(--yellow-50)] px-2.5 py-0.5 font-semibold text-[var(--yellow-700)]">
                M-04 · ONLY_IN_CLOUD
              </span>
              <span className="font-semibold text-[var(--yellow-700)]">Maps + Gemini TTS</span>
            </div>
            <h3 className="text-sm font-semibold text-ink">4. Maps + Expressive TTS (groundedOracleModel)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-3)]">
              Google Maps Grounding +{" "}
              <code className="t-mono text-[var(--ink-2)]">gemini-3.8-flash-tts</code> expressive voice
              with Web Speech fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerMode("M-04")}
            className="relative z-10 mt-1 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--yellow-200)] bg-[var(--yellow-50)] px-3 py-2 text-xs font-semibold text-[var(--yellow-700)] transition-colors hover:brightness-95"
          >
            <MapPin className="h-3.5 w-3.5" /> Run M-04 Maps + TTS
          </button>
        </div>
      </div>
    </section>
  );
}
