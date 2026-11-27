import React from "react";
import { Terminal } from "lucide-react";
import type { HybridTelemetryEventDoc } from "../lib/sync";

export interface TelemetryLedgerProps {
  roomCode: string;
  telemetryEvents: HybridTelemetryEventDoc[];
}

export function TelemetryLedger({
  roomCode,
  telemetryEvents
}: TelemetryLedgerProps) {
  return (
    <section
      aria-label="Firestore Hybrid Telemetry Ledger"
      className="bg-[#111827] border border-slate-800 rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            Firestore Hybrid Provenance &amp; FinOps Audit Ledger (<code>rooms/{roomCode}/hybridTelemetry</code>)
          </h2>
          <p className="text-xs text-slate-400">
            Firebase Console AI Monitoring only tracks cloud calls—it has zero visibility into on-device inference. VoxBridge bridges this blind spot by logging every{" "}
            <code>result.response.inferenceSource</code> event across Android and Chrome 139+.
          </p>
        </div>
        <div className="text-xs font-mono text-emerald-300">
          {telemetryEvents.length} Logged Calls · 100% Zero Raw Photo Egress
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 px-2.5">Platform</th>
              <th className="py-2 px-2.5">Model Instance</th>
              <th className="py-2 px-2.5">InferenceMode</th>
              <th className="py-2 px-2.5">Provenance</th>
              <th className="py-2 px-2.5">Latency</th>
              <th className="py-2 px-2.5">Cost Saved</th>
              <th className="py-2 px-2.5">PII Egress</th>
              <th className="py-2 px-2.5">Operation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {telemetryEvents.slice(0, 10).map((ev) => (
              <tr key={ev.eventId} className="hover:bg-slate-900/60">
                <td className="py-2 px-2.5 text-slate-300">{ev.platform}</td>
                <td className="py-2 px-2.5 text-slate-200">
                  {ev.modelId} · {ev.modelName}
                </td>
                <td className="py-2 px-2.5 text-slate-300">{ev.inferenceMode}</td>
                <td className="py-2 px-2.5">
                  {ev.isFallback ? (
                    <span
                      title={ev.fallbackReason || "SDK unavailable"}
                      className="px-2 py-0.5 rounded font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/40"
                    >
                      🟡 DEMO_FALLBACK
                    </span>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        ev.inferenceSource === "ON_DEVICE"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                      }`}
                    >
                      {ev.inferenceSource}
                      {ev.isSimulatedReplay ? " (REPLAY)" : ""}
                    </span>
                  )}
                </td>
                <td className="py-2 px-2.5 text-slate-200">{ev.latencyMs}ms</td>
                <td className="py-2 px-2.5 text-emerald-300">
                  {ev.isFallback
                    ? "$0.00 (Fallback)"
                    : ev.inferenceSource === "ON_DEVICE"
                    ? `$0.00 (+$${ev.costSavedUsd.toFixed(4)})`
                    : "Cloud Tier"}
                </td>
                <td className="py-2 px-2.5 text-emerald-400">
                  {ev.rawPiiEgressBytes}B
                </td>
                <td className="py-2 px-2.5 text-slate-300">
                  {ev.operationLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
