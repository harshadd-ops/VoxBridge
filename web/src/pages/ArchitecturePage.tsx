import React, { useRef, useState } from "react";
import { Button, Tabs } from "@heroui/react";
import { m, useReducedMotion, useScroll } from "motion/react";
import { useVakyamThemeLang } from "@/i18n/vakyamStrings";
import { Reveal, RevealGroup, RevealItem } from "@/motion/primitives";
import { ConcentricPulse } from "@/components/effects/ConcentricPulse";
import { Section, SectionHeader } from "@/components/layout/Section";
import { KeyboardDemo } from "@/components/mockups/KeyboardDemo";
import { PhoneMockup, type ScreenVariant } from "@/components/mockups/PhoneMockup";
import { CheckIcon } from "@/components/ui/Icons";

const HOW_IT_WORKS_TABS: Array<{
  id: Exclude<ScreenVariant, "calibration">;
  stepNumber: string;
  tabLabel: string;
  title: string;
  description: string;
  bullets: string[];
  screenAlt: string;
  screenCaption: string;
}> = [
  {
    id: "daily-needs",
    stepNumber: "01",
    tabLabel: "Quick Chat",
    title: "Six gaze tiles. One dwell to speak.",
    description:
      "Immediate bedside needs—water, pain, bathroom, rest—sit one eye-gaze away. SLP therapy boards generated in Chrome 139+ sync straight into this grid.",
    bullets: [
      "4–8 large high-contrast gaze tiles with dwell-ring progress",
      "Works 100% offline with cached Marathi, Hindi & English audio",
      "Updates live when clinicians push new boards via QuickChatManager"
    ],
    screenAlt: "Vakyam Quick Chat screen with six gaze-selectable tiles",
    screenCaption: "Quick Chat grid on landscape Android bedside device"
  },
  {
    id: "conversation",
    stepNumber: "02",
    tabLabel: "Conversation",
    title: "Context-aware replies from what was just heard.",
    description:
      "M-01 scrubs local scene context and M-02 Gemini Nano 4 predicts 4 natural replies in under 140ms—zero raw video or audio ever leaves the room.",
    bullets: [
      "Scrubs faces & Rx labels locally via M-01 ONLY_ON_DEVICE",
      "4 JSON AAC tiles synthesized in <140ms via M-02 PREFER_ON_DEVICE",
      "Escalates to M-03/M-04 cloud only when multilingual or Maps grounding is requested"
    ],
    screenAlt: "Vakyam two-way conversation screen with context-aware reply tiles",
    screenCaption: "Two-way conversation mode with local AI reply predictions"
  },
  {
    id: "keyboard",
    stepNumber: "03",
    tabLabel: "4-Box Keyboard",
    title: "26 letters compressed into 4 comfortable eye zones.",
    description:
      "Patients never hunt across tiny keys. Two glances pick a quadrant and a letter, while on-device AI expands the full context-grounded sentence.",
    bullets: [
      "4 ergonomic eye quadrants reduce saccade fatigue",
      "On-device word & sentence completion tailored to caregiver context",
      "Full keyboard & switch-access parity for clinical testing"
    ],
    screenAlt: "Vakyam 4-box ambiguous eye keyboard screen",
    screenCaption: "4-box eye keyboard with on-device sentence completion"
  }
];

const VALIDATION_STEPS = [
  {
    id: "v1",
    phase: "Phase 01",
    badge: "Vakyam V1",
    title: "Front-Camera Eye Gaze",
    description:
      "Proved reliable 6-direction gaze & dwell detection on standard ₹8,000 Android phones without infrared hardware."
  },
  {
    id: "v2",
    phase: "Phase 02",
    badge: "Field Trial",
    title: "Bedside ICU Validation",
    description:
      "Validated 4-Box Ambiguous Keyboard and Marathi/Hindi/English Quick Chat with post-stroke aphasia patients."
  },
  {
    id: "v3",
    phase: "Phase 03",
    badge: "Split-Brain AI",
    title: "4-Mode Firebase Router",
    description:
      "Added M-01 Privacy Vault and M-02 Edge Reflex on AICore Gemini Nano 4 with cloud escalation in M-03 & M-04."
  },
  {
    id: "v4",
    phase: "Phase 04",
    badge: "Chrome 139+",
    title: "9,216-Token SLP Studio",
    description:
      "Unlocked Desktop Chrome Built-in AI Prompt API to author 8-tile rehab boards locally at $0.00 cost."
  },
  {
    id: "v5",
    phase: "Phase 05",
    badge: "Live Now",
    title: "Firestore Room & FinOps",
    description:
      "Real-time Caregiver YesNoOverlay loop and full ON_DEVICE vs. IN_CLOUD provenance telemetry across devices."
  }
];

const PROVENANCE_ROWS = [
  {
    capability: "6-Direction Eye-Gaze Tracker & Dwell Ring",
    origin: "Pre-Existing Vakyam Foundation",
    detail: "Android camera gaze classifier, 4-Box Ambiguous Keyboard, and QuickChatManager UI."
  },
  {
    capability: "Marathi / Hindi / English Bilingual Bedside UI",
    origin: "Pre-Existing Vakyam Foundation",
    detail: "Low-strain Sage Paper palette, Fraunces + Figtree + Mukta type, and bedside TTS."
  },
  {
    capability: "4-Mode Firebase AI Logic Split-Brain Router",
    origin: "New VoxBridge Addition",
    detail: "ONLY_ON_DEVICE, PREFER_ON_DEVICE, PREFER_IN_CLOUD, and ONLY_IN_CLOUD cached models."
  },
  {
    capability: "M-01 Privacy Vault & Normalized JPEG Scene Lab",
    origin: "New VoxBridge Addition",
    detail: "Local PII scrubbing (0B raw egress) + 1-click canvas image/jpeg multimodal reflex."
  },
  {
    capability: "Chrome 139+ 9,216-Token SLP Board Generator",
    origin: "New VoxBridge Addition",
    detail: "2.3× desktop context window authoring 8-tile rehab boards synced to Android."
  },
  {
    capability: "Caregiver Yes/No Loop & Hybrid FinOps Ledger",
    origin: "New VoxBridge Addition",
    detail: "Firestore room sync for YesNoOverlay + ON_DEVICE/IN_CLOUD latency & savings telemetry."
  }
];

export function ArchitecturePage() {
  const { lang } = useVakyamThemeLang();
  const [selectedTab, setSelectedTab] = useState<string>("daily-needs");
  const [showCalibration, setShowCalibration] = useState(false);

  const railRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 85%", "end 55%"]
  });
  const reduceMotion = useReducedMotion();
  const lastIndex = VALIDATION_STEPS.length - 1;

  return (
    <div className="pt-36 pb-16 md:pt-40">
      <div className="container-x">
        <SectionHeader
          id="architecture-heading"
          eyebrow="Split-Brain Architecture"
          title="From Eye-Gaze Hardware to Hybrid AI"
          subtitle="How Vakyam's proven Android bedside communicator pairs with VoxBridge's Firebase AI Logic 4-mode router and Chrome 139+ SLP workbench."
        />
      </div>

      {/* HowItWorks glass-tabs + PhoneMockup + KeyboardDemo */}
      <Section id="how-it-works" labelledBy="how-it-works-heading">
        <SectionHeader
          id="how-it-works-heading"
          eyebrow="Three Bedside Modes"
          title="Built for tired eyes and noisy wards."
          subtitle="Switch between Quick Chat, two-way Conversation, and the interactive 4-Box Eye Keyboard."
        />

        <Tabs
          selectedKey={selectedTab}
          onSelectionChange={(key) => {
            setSelectedTab(String(key));
            setShowCalibration(false);
          }}
          className="glass-tabs mt-10 w-full md:mt-14"
        >
          <Tabs.ListContainer className="mx-auto w-full md:w-fit">
            <Tabs.List
              aria-label="Vakyam bedside modes"
              className="w-full max-md:grid max-md:grid-cols-3"
            >
              {HOW_IT_WORKS_TABS.map((tab) => (
                <Tabs.Tab
                  key={tab.id}
                  id={tab.id}
                  className="min-h-11 justify-center px-2 text-center leading-tight max-md:text-[13px] md:whitespace-nowrap"
                >
                  <span className="t-mono mr-2 max-md:hidden">{tab.stepNumber}</span>
                  {tab.tabLabel}
                  <Tabs.Indicator />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>

          {HOW_IT_WORKS_TABS.map((tab) => {
            const mode: ScreenVariant = showCalibration ? "calibration" : tab.id;
            const alt = showCalibration
              ? "Vakyam 6-point gaze calibration screen"
              : tab.screenAlt;
            const caption = showCalibration
              ? "6-point calibration takes under 15 seconds at the bedside"
              : tab.screenCaption;

            return (
              <Tabs.Panel key={tab.id} id={tab.id} className="mt-10 p-0 outline-none md:mt-14">
                <div className="card-s surface-lg overflow-hidden p-6 md:p-12">
                  <m.div
                    key={`${tab.id}-${mode}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14"
                  >
                    <div className="order-2 lg:order-1">
                      <h3 className="t-h3 text-ink">{tab.title}</h3>
                      <p className="mt-4 text-[16px] leading-[1.65] text-[var(--ink-3)] md:text-[17px]">
                        {tab.description}
                      </p>

                      <ul className="mt-8 flex flex-col">
                        {tab.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="hairline-t flex items-start gap-3 py-4 text-[16px] leading-snug text-[var(--ink-2)]"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--indigo-100)] text-[var(--indigo-700)] dark:text-[var(--indigo-800)]">
                              <CheckIcon size={12} strokeWidth={2.6} />
                            </span>
                            {bullet}
                          </li>
                        ))}
                      </ul>

                      <div className="hairline-t pt-6">
                        <p className="t-caption">
                          Need to verify gaze alignment before a session? Preview the 6-point
                          calibration screen.
                        </p>
                        <Button
                          variant="secondary"
                          onPress={() => setShowCalibration((prev) => !prev)}
                          className="mt-4 h-11 rounded-full px-5"
                        >
                          {showCalibration ? "Return to mode preview" : "Preview gaze calibration"}
                        </Button>
                      </div>
                    </div>

                    <div className="relative order-1 flex justify-center lg:order-2">
                      <div
                        aria-hidden="true"
                        className="glow-band top-1/2 !right-0 !left-0 -translate-y-1/2 opacity-40"
                      />
                      <PhoneMockup
                        mode={mode}
                        lang={lang}
                        screenAlt={alt}
                        caption={caption}
                        className="relative max-w-[640px]"
                      />
                    </div>
                  </m.div>
                </div>

                {tab.id === "keyboard" && <KeyboardDemo lang={lang} />}
              </Tabs.Panel>
            );
          })}
        </Tabs>
      </Section>

      {/* Validation Timeline Rail */}
      <Section id="validation" labelledBy="validation-heading">
        <SectionHeader
          id="validation-heading"
          eyebrow="Evolution & Validation"
          title="From bedside prototype to hybrid edge-cloud AAC."
          subtitle="Each layer builds cleanly on Vakyam's tested Android eye-gaze core."
        />

        <div ref={railRef} className="relative mt-14 md:mt-20">
          <span
            aria-hidden="true"
            className="absolute top-[7px] right-0 left-0 hidden h-px bg-[var(--hairline-strong)] lg:block"
          />
          <m.span
            aria-hidden="true"
            style={{ scaleX: reduceMotion ? 1 : scrollYProgress }}
            className="absolute top-[6.5px] right-0 left-0 hidden h-[2px] origin-left bg-gradient-to-r from-[var(--orange)] via-[var(--amber)] to-[var(--peri)] lg:block"
          />

          <RevealGroup
            stagger={0.12}
            className="relative grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-6"
          >
            {VALIDATION_STEPS.map((step, i) => {
              const isCurrent = i === lastIndex;
              return (
                <RevealItem key={step.id} className="relative flex gap-5 lg:flex-col lg:gap-0">
                  {i < lastIndex && (
                    <span
                      aria-hidden="true"
                      className="absolute top-5 bottom-[-2.5rem] left-[7px] w-px bg-[var(--hairline-strong)] lg:hidden"
                    />
                  )}
                  {isCurrent ? (
                    <span className="relative z-10 mt-0.5 h-[15px] w-[15px] shrink-0 lg:mt-0">
                      <ConcentricPulse
                        size={32}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="relative z-10 mt-0.5 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-[var(--indigo-500)] bg-[var(--bg)] lg:mt-0"
                    />
                  )}
                  <div className="lg:mt-7">
                    <p className="t-mono text-[var(--ink-3)]">
                      {step.phase} ·{" "}
                      <span className="font-semibold text-[var(--indigo-900)]">{step.badge}</span>
                    </p>
                    <h3 className="t-title mt-3 text-[18px] text-ink">{step.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-3)]">
                      {step.description}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </Section>

      {/* Transparent Pre-Existing Vakyam Foundation vs. New VoxBridge Additions Table */}
      <Section id="provenance-matrix" labelledBy="provenance-matrix-heading">
        <SectionHeader
          id="provenance-matrix-heading"
          eyebrow="Hackathon Transparency"
          title="Pre-Existing Vakyam Foundation vs. New VoxBridge Additions"
          subtitle="Clear architectural attribution separating Vakyam's pre-existing bedside AAC app from the new Firebase Hybrid AI & Chrome 139+ additions."
        />

        <Reveal className="mt-10 md:mt-14">
          <div className="card-s surface-lg overflow-hidden p-5 md:p-8">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--hairline-strong)] font-mono text-xs text-[var(--ink-3)]">
                    <th className="px-3 py-3 font-medium">Capability</th>
                    <th className="px-3 py-3 font-medium">Origin</th>
                    <th className="px-3 py-3 font-medium">Implementation Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {PROVENANCE_ROWS.map((row) => {
                    const isNew = row.origin.startsWith("New");
                    return (
                      <tr
                        key={row.capability}
                        className="transition-colors hover:bg-[var(--bg-2)]"
                      >
                        <td className="px-3 py-3.5 font-medium text-ink">{row.capability}</td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                              isNew
                                ? "border-[var(--green-200)] bg-[var(--green-50)] text-[var(--green-600)]"
                                : "border-[var(--indigo-200)] bg-[var(--indigo-50)] text-[var(--indigo-800)]"
                            }`}
                          >
                            {row.origin}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-[var(--ink-2)]">{row.detail}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
