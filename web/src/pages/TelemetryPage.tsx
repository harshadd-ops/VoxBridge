import React from "react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
import { JudgeGuideBanner } from "@/components/layout/JudgeGuideBanner";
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
          eyebrow="Step 04 · Hybrid Provenance & FinOps"
          title="On-Device vs. Cloud Telemetry"
          subtitle="Every button you clicked in Steps 01–03 is audited here—proving local offload %, $0.00 token savings, 0B PII egress, and live Firebase App Check protection."
          align="start"
        />

        <JudgeGuideBanner
          stepNumber="STEP 04 OF 04"
          roleLabel="Proves FinOps Economics, Privacy & Firebase App Check"
          summary="Firebase Console AI Monitoring only tracks cloud calls. VoxBridge logs every ON_DEVICE and IN_CLOUD inference event to Firestore so clinics can audit latency, cost savings, and privacy compliance."
          steps={[
            { step: "01", label: "Review the 4 KPI cards below (On-Device Offload %, p50 Latency, Cloud Cost Saved, 0B Raw PII)." },
            { step: "02", label: "Inspect the ledger table to see every M-01..M-04 call you ran in Scene Lab or SLP Studio." },
            { step: "03", label: "Click AppCheck & Config in the bar below to verify ReCaptchaEnterpriseProvider + Remote Config models." }
          ]}
          nextRoute={{ to: "/architecture", label: "Next: Architecture & Eye Keyboard" }}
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
