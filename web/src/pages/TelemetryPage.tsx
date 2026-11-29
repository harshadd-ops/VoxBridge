import React from "react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
import { SectionHeader } from "@/components/layout/Section";
import { TelemetryLedger } from "@/components/TelemetryLedger";

export function TelemetryPage() {
  const { roomCode, finopsMetrics, telemetryEvents } = useVoxBridge();

  const kpis = [
    {
      label: "On-Device Offload",
      value: `${finopsMetrics.offloadPct}%`,
      sub: `${finopsMetrics.totalCalls} logged hybrid calls`
    },
    {
      label: "Local p50 Latency",
      value: `${finopsMetrics.p50Latency}ms`,
      sub: "Gemini Nano 4 edge reflex median"
    },
    {
      label: "Cloud Cost Saved",
      value: `$${finopsMetrics.totalSavedUsd}`,
      sub: "Zero token billing on M-01 & M-02"
    },
    {
      label: "Raw PII Egress",
      value: "0B",
      sub: "100% face & Rx scrubbing on-device"
    }
  ];

  return (
    <div className="pt-36 pb-16 md:pt-40">
      <div className="container-x flex flex-col gap-6">
        <SectionHeader
          id="telemetry-heading"
          eyebrow="Hybrid Provenance & FinOps"
          title="On-Device vs. Cloud Telemetry"
          subtitle="Audit every inference call across Android AICore and Chrome 139+ Built-in AI—bridging the visibility gap for local execution."
          align="start"
        />

        <WorkbenchControlStrip />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="card-s is-interactive p-5 md:p-6">
              <span className="t-mono text-[var(--ink-3)]">{kpi.label}</span>
              <p className="font-display text-ember mt-3 text-[clamp(2rem,3.4vw,2.75rem)] leading-none tracking-[-0.025em]">
                {kpi.value}
              </p>
              <p className="mt-2.5 text-xs text-[var(--ink-2)]">{kpi.sub}</p>
            </div>
          ))}
        </div>

        <TelemetryLedger roomCode={roomCode} telemetryEvents={telemetryEvents} />
      </div>
    </div>
  );
}
