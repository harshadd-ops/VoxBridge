import React from "react";
import { Terminal } from "lucide-react";
import type { HybridTelemetryEventDoc } from "../lib/sync";

export interface TelemetryLedgerProps {
  roomCode: string;
  telemetryEvents: HybridTelemetryEventDoc[];
}

export function TelemetryLedger({ roomCode, telemetryEvents }: TelemetryLedgerProps) {
  return (
    <section
      aria-label="Firestore Hybrid Telemetry Ledger"
      className="card-s surface-lg p-5 md:p-7"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <h2 className="t-title flex items-center gap-2 text-ink">
            <Terminal className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
            <span>
              Firestore Hybrid Provenance &amp; FinOps Audit Ledger (
              <code className="t-mono rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[var(--indigo-800)]">
                rooms/{roomCode}/hybridTelemetry
              </code>
              )
            </span>
          </h2>
          <p className="t-caption mt-1.5">
            Firebase Console AI Monitoring only tracks cloud calls—it has zero visibility into
            on-device inference. VoxBridge bridges this blind spot by logging every{" "}
            <code className="t-mono">result.response.inferenceSource</code> event across Android and
            Chrome 139+.
          </p>
        </div>
        <div className="chip-s border-[var(--green-200)] bg-[var(--green-50)] font-mono text-xs text-[var(--green-600)]">
          {telemetryEvents.length} Logged Calls · 100% Zero Raw Photo Egress
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--hairline-strong)] text-[var(--ink-3)]">
              <th className="px-3 py-2.5 font-medium">Platform</th>
              <th className="px-3 py-2.5 font-medium">Model Instance</th>
              <th className="px-3 py-2.5 font-medium">InferenceMode</th>
              <th className="px-3 py-2.5 font-medium">Provenance</th>
              <th className="px-3 py-2.5 font-medium">Latency</th>
              <th className="px-3 py-2.5 font-medium">Cost Saved</th>
              <th className="px-3 py-2.5 font-medium">PII Egress</th>
              <th className="px-3 py-2.5 font-medium">Operation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--hairline)]">
            {telemetryEvents.slice(0, 10).map((ev) => (
              <tr key={ev.eventId} className="transition-colors hover:bg-[var(--bg-2)]">
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{ev.platform}</td>
                <td className="px-3 py-2.5 font-medium text-ink">
                  {ev.modelId} · {ev.modelName}
                </td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{ev.inferenceMode}</td>
                <td className="px-3 py-2.5">
                  {ev.isFallback ? (
                    <span
                      title={ev.fallbackReason || "SDK unavailable"}
                      className="inline-flex items-center rounded-full border border-[var(--yellow-200)] bg-[var(--yellow-50)] px-2.5 py-0.5 font-semibold text-[var(--yellow-700)]"
                    >
                      DEMO_FALLBACK
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${
                        ev.inferenceSource === "ON_DEVICE"
                          ? "border-[var(--green-200)] bg-[var(--green-50)] text-[var(--green-600)]"
                          : "border-[var(--indigo-200)] bg-[var(--indigo-50)] text-[var(--indigo-800)]"
                      }`}
                    >
                      {ev.inferenceSource}
                      {ev.isSimulatedReplay ? " (REPLAY)" : ""}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-ink">{ev.latencyMs}ms</td>
                <td className="px-3 py-2.5 font-medium text-[var(--green-600)]">
                  {ev.isFallback
                    ? "$0.00 (Fallback)"
                    : ev.inferenceSource === "ON_DEVICE"
                      ? `$0.00 (+$${ev.costSavedUsd.toFixed(4)})`
                      : "Cloud Tier"}
                </td>
                <td className="px-3 py-2.5 font-semibold text-[var(--green-600)]">
                  {ev.rawPiiEgressBytes}B
                </td>
                <td className="px-3 py-2.5 text-[var(--ink-2)]">{ev.operationLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
