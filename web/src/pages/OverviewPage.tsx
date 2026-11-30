import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ProgressBar } from "@heroui/react";
import { Download } from "lucide-react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { useVakyamThemeLang } from "@/i18n/vakyamStrings";
import { useIsNarrow } from "@/hooks/useMediaQuery";
import {
  ANDROID_APK_FILENAME,
  ANDROID_APK_URL,
  ANDROID_APK_VERSION
} from "@/lib/appRelease";
import { trackSpotlight } from "@/lib/spotlight";
import { MaskHeadline, Reveal, RevealGroup, RevealItem } from "@/motion/primitives";
import { KolamDivider, CornerMotif } from "@/components/brand/Ornaments";
import { BorderBeam } from "@/components/effects/BorderBeam";
import { CardArc } from "@/components/effects/CardArc";
import { GazeEyes } from "@/components/effects/GazeEyes";
import { WordSwap } from "@/components/effects/WordSwap";
import { Eyebrow, Section, SectionHeader } from "@/components/layout/Section";
import { PhoneMockup } from "@/components/mockups/PhoneMockup";
import {
  ArrowUpRightIcon,
  CheckIcon,
  LaptopIcon,
  SmartphoneIcon,
  TopicIcon
} from "@/components/ui/Icons";

const launchpadBackground = [
  "radial-gradient(ellipse 60% 45% at 85% 15%, rgba(85,106,220,0.34) 0%, transparent 70%)",
  "radial-gradient(ellipse 75% 40% at 50% 112%, rgba(249,115,12,0.62) 0%, rgba(255,176,83,0.28) 44%, transparent 76%)",
  "linear-gradient(180deg, #0f1028 0%, #15173a 58%, #1c1f4d 100%)"
].join(", ");

const WORKBENCH_DIRECTORY = [
  {
    id: "context-ai",
    badge: "Step 01 · Hybrid Vision",
    title: "1. Multimodal Scene Lab",
    description:
      "Pick a sample bedside photo (Pharmacy, Transit, Hospital, Dinner), run modes M-01 to M-04, and watch the top status bar switch between On-Device ($0, 0B PII) and Cloud.",
    cta: "Try Scene Lab",
    to: "/scene-lab",
    size: "large" as const,
    detail: "Best place for judges to test all 4 Firebase AI Logic modes in 30 seconds"
  },
  {
    id: "nurses",
    badge: "Step 02 · Live Android Sync",
    title: "2. Caregiver Yes/No Loop",
    description:
      "Send a Yes/No check-in question from Chrome to the patient's Android phone (YesNoOverlay) and watch Gaze YES / Gaze NO answers sync back live.",
    cta: "Try Caregiver Loop",
    to: "/caregiver",
    size: "large" as const,
    detail: "Real-time Firestore sync across Room VOX26A"
  },
  {
    id: "languages",
    badge: "Step 03 · 9,216 Tokens",
    title: "3. SLP Therapy Studio",
    description:
      "Generate a personalized 8-tile speech board in Chrome (using Chrome's 9,216-token context window) and push it straight to the Android Quick Chat screen.",
    cta: "Try SLP Studio",
    to: "/slp-studio",
    size: "small" as const
  },
  {
    id: "privacy",
    badge: "Step 04 · FinOps & Security",
    title: "4. Hybrid Telemetry & App Check",
    description:
      "Verify the live Firestore log of On-Device vs. Cloud calls, cost savings ($0.00 local), 0B raw PII egress, and live ReCaptchaEnterpriseProvider App Check status.",
    cta: "Inspect Telemetry",
    to: "/telemetry",
    size: "small" as const
  }
];

export function OverviewPage() {
  const { lang } = useVakyamThemeLang();
  const {
    roomCode,
    authUid,
    engineReady,
    engineProgress,
    engineStageLabel,
    isActivatingEngine,
    handleActivateEngineClick,
    finopsMetrics,
    nanoAvailability
  } = useVoxBridge();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center 45%"]
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const lift = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const isNarrow = useIsNarrow();

  const headline =
    lang === "mr"
      ? "प्रत्येक रुग्णासाठी आवाज. शून्य वैयक्तिक डेटा बाहेर."
      : "A voice for every patient. Zero raw PII egress.";

  const chips = [
    "0B Raw PII Egress",
    "9,216-Token Chrome Nano 4",
    "4-Mode Split-Brain Router",
    "Android Eye-Gaze Sync"
  ];

  return (
    <div className="flex flex-col">
      {/* Vakyam Hero with sky-arc, halo, KolamDivider, CardArc of 3 PhoneMockups */}
      <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden"
        >
          <div className="sky-arc [--arc-top:-300px] [--arc-w:1800px] md:[--arc-top:-640px] md:[--arc-w:2900px]" />
          <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white via-white/80 to-transparent dark:from-[var(--bg)] dark:via-[var(--bg)]/80" />
          <div className="halo top-[300px] left-1/2 h-[400px] w-[600px] -translate-x-1/2" />
        </div>

        <div className="container-x relative z-10 flex flex-col items-center pt-40 text-center md:pt-48">
          <Reveal>
            <KolamDivider className="text-[var(--indigo-300)] dark:text-[var(--indigo-200)]" />
          </Reveal>

          <Reveal delay={0.05} className="mt-5">
            <Eyebrow>
              <span className="text-[13px] tracking-[0.025em] normal-case md:text-[15px]">
                {lang === "mr"
                  ? "वाक्यम् × VoxBridge · हायब्रिड ऑन-डिव्हाइस AI"
                  : "Vakyam × VoxBridge · Hybrid On-Device & Cloud AAC"}
              </span>
            </Eyebrow>
          </Reveal>

          <MaskHeadline
            as="h1"
            id="hero-heading"
            text={headline}
            delay={0.1}
            className="t-display mt-8 max-w-[14ch] text-ink md:max-w-[16ch]"
          />

          <Reveal delay={0.35}>
            <p className="mx-auto mt-4 max-w-[42rem] text-[16px] leading-[1.75] text-[var(--ink-2)] md:text-[20px]">
              {lang === "mr"
                ? "ऑन-डिव्हाइस Gemini Nano 4, Chrome 139+ SLP स्टुडिओ आणि अँड्रॉइड आय-गेझ कम्युनिकेटर यांचे सुरक्षित रिअल-टाइम संकलन."
                : "Non-speaking patients lose their voice when AAC boards take 5+ seconds or Wi-Fi drops. VoxBridge pairs the patient's eye-gaze Android phone with this Chrome Caregiver & Speech Therapist workspace using on-device Gemini Nano 4 and cloud Gemini 3.8."}
            </p>
          </Reveal>

          <Reveal
            delay={0.45}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5 md:gap-4"
          >
            <Link
              to="/scene-lab"
              onPointerMove={trackSpotlight}
              className="btn-hero btn-hero-filled spotlight inline-flex items-center justify-center gap-2.5 no-underline"
            >
              <span
                className="gaze-dot h-2 w-2 rounded-full bg-[var(--orange)]"
                aria-hidden="true"
              />
              <span>Launch Scene Lab</span>
              <ArrowUpRightIcon size={17} className="arrow" />
            </Link>
            <a
              href={ANDROID_APK_URL}
              download={ANDROID_APK_FILENAME}
              rel="noopener noreferrer"
              onPointerMove={trackSpotlight}
              className="btn-hero btn-hero-indigo spotlight inline-flex items-center justify-center gap-2.5 no-underline"
            >
              <Download className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>{lang === "mr" ? "अ‍ॅप डाउनलोड करा" : "Download App"}</span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight dark:bg-black/15">
                APK {ANDROID_APK_VERSION}
              </span>
            </a>
            <Link
              to="/architecture"
              onPointerMove={trackSpotlight}
              className="btn-hero btn-hero-outline spotlight inline-flex items-center justify-center gap-2 no-underline"
            >
              <span>Explore Architecture</span>
            </Link>
          </Reveal>

          <Reveal delay={0.55} className="mt-6 flex flex-wrap justify-center gap-2">
            {chips.map((chip) => (
              <span key={chip} className="chip-s chip-neutral rounded-full font-medium">
                <CheckIcon size={14} className="text-[var(--ink-3)]" />
                {chip}
              </span>
            ))}
          </Reveal>
        </div>

        {/* 3 fanned Android PhoneMockups over glow-band */}
        <div className="relative mt-16 md:mt-24">
          <div aria-hidden="true" className="glow-band top-[38%]" />
          <div ref={stageRef} className="relative z-10 px-4 [perspective:1400px]">
            <m.div
              style={
                reduceMotion
                  ? undefined
                  : { rotateX, scale, y: lift, transformOrigin: "50% 100%" }
              }
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5, ease: [0.25, 1, 0.5, 1] }}
              className="will-change-transform"
            >
              {isNarrow ? (
                <PhoneMockup
                  mode="daily-needs"
                  screenAlt="Vakyam bedside Quick Chat screen"
                  className="mx-auto max-w-[560px]"
                />
              ) : (
                <CardArc
                  className="mx-auto h-[330px] max-w-[1200px] lg:h-[370px]"
                  angle={7}
                  gap={360}
                  yOffset={22}
                  items={[
                    <PhoneMockup
                      key="c"
                      mode="conversation"
                      screenAlt="Vakyam two-way bedside conversation screen"
                      className="w-[440px] lg:w-[500px]"
                    />,
                    <PhoneMockup
                      key="d"
                      mode="daily-needs"
                      screenAlt="Vakyam Quick Chat gaze tiles screen"
                      className="w-[560px] lg:w-[640px]"
                    />,
                    <PhoneMockup
                      key="k"
                      mode="keyboard"
                      screenAlt="Vakyam 4-box ambiguous eye keyboard screen"
                      className="w-[440px] lg:w-[500px]"
                    />
                  ]}
                />
              )}
            </m.div>
          </div>
        </div>
      </section>

      {/* TryProduct-style Hybrid AI Launchpad */}
      <Section id="launchpad" labelledBy="launchpad-heading">
        <SectionHeader
          id="launchpad-heading"
          eyebrow="Hybrid AI Launchpad"
          title="Warm local weights in one click. Pair across devices."
          subtitle="Initialize Chrome 139+ Built-in AI Gemini Nano 4 locally or route directly into the live Android bedside room."
        />

        <Reveal className="mt-10 md:mt-14">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
            {/* Dark indigo-ember Launchpad card (exact TryProduct treatment) */}
            <div
              className="relative flex flex-col justify-between overflow-hidden rounded-[28px] p-6 text-white shadow-[var(--shadow-surface)] outline-1 outline-[var(--hairline-strong)] sm:p-8 md:p-10 lg:col-span-7"
              style={{ background: launchpadBackground }}
            >
              <BorderBeam size={160} duration={10} width={1.5} />
              <span aria-hidden="true" className="grain absolute inset-0" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-3.5 py-1.5 ring-1 ring-white/15 backdrop-blur-md">
                    <span
                      className="gaze-dot h-2 w-2 rounded-full bg-[var(--orange)]"
                      aria-hidden="true"
                    />
                    <span className="t-mono text-white/90">
                      Live Room Pairing · {roomCode} · UID {authUid}
                    </span>
                  </span>
                  <GazeEyes size={40} className="shrink-0 max-sm:hidden" />
                </div>

                <h3 className="font-display mt-6 text-[clamp(1.6rem,2.8vw,2.35rem)] leading-[1.12] tracking-[-0.02em] text-balance text-white md:mt-7">
                  Chrome 139+ On-Device Gemini Nano 4 Engine
                </h3>

                <p className="mt-3 max-w-xl text-[15px] leading-[1.65] text-[#C9D5FF] md:text-[16px]">
                  {nanoAvailability.available
                    ? `${nanoAvailability.statusText}. Warm local weights for 0B PII scene scrubbing, <140ms AAC tile prediction, and 9,216-token SLP board generation.`
                    : "Works on any browser: if Chrome 139+ local Gemini Nano 4 weights (22 GB disk) are not enabled on this machine, VoxBridge automatically routes to Firebase Cloud (gemini-3.8-flash) or lets you test Airplane Mode via the Replay Bar in Scene Lab."}
                </p>

                {/* Progress + 3-stat strip */}
                <div className="mt-6 rounded-[16px] bg-white/[0.07] p-4 ring-1 ring-white/12 backdrop-blur-sm">
                  <div className="mb-2 flex items-center justify-between font-mono text-xs text-[#FFB053]">
                    <span>{engineStageLabel}</span>
                    <span>{engineReady ? "100% READY" : `${engineProgress}%`}</span>
                  </div>
                  <ProgressBar
                    aria-label="Gemini Nano 4 engine activation progress"
                    value={engineReady ? 100 : engineProgress}
                    className="w-full"
                  >
                    <ProgressBar.Track className="h-2 rounded-full bg-white/15">
                      <ProgressBar.Fill className="rounded-full bg-gradient-to-r from-[#F9730C] to-[#FFB053]" />
                    </ProgressBar.Track>
                  </ProgressBar>
                </div>
              </div>

              <div className="relative z-10 mt-8 border-t border-white/12 pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={handleActivateEngineClick}
                    disabled={isActivatingEngine}
                    onPointerMove={trackSpotlight}
                    className="btn-hero spotlight inline-flex cursor-pointer items-center justify-center gap-2.5 bg-white px-7 font-semibold text-[#15173a] shadow-[0_12px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.6)] disabled:opacity-70"
                  >
                    <span
                      className="gaze-dot h-2.5 w-2.5 rounded-full bg-[var(--orange)]"
                      aria-hidden="true"
                    />
                    <span>
                      {engineReady
                        ? "On-Device Gemini Nano 4 Warm (100%)"
                        : isActivatingEngine
                          ? `Warming Local Weights (${engineProgress}%)...`
                          : "Activate On-Device Gemini Nano 4 Engine"}
                    </span>
                  </button>

                  <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2 font-mono text-[12.5px] font-medium text-white/90 ring-1 ring-white/18 backdrop-blur-sm">
                    {finopsMetrics.offloadPct}% Local · p50 {finopsMetrics.p50Latency}ms
                  </span>
                </div>

                <p className="mt-3.5 text-center text-[12.5px] text-white/65 sm:text-left">
                  Camera frames and patient face vectors remain 100% on-device via M-01 Privacy
                  Vault (0B raw PII egress).
                </p>
              </div>
            </div>

            {/* 2 CornerMotif Device Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
              <div
                onPointerMove={trackSpotlight}
                className="card-s spotlight group relative flex flex-col justify-between overflow-hidden rounded-[24px] p-6 md:p-7"
              >
                <CornerMotif variant={1} />
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--indigo-100)] text-[var(--indigo-700)] dark:text-[var(--indigo-800)]">
                      <SmartphoneIcon size={22} />
                    </span>
                    <span className="chip-s chip-neutral !px-2.5 !py-1 text-[12px]">
                      Android Bedside App · {ANDROID_APK_VERSION}
                    </span>
                  </div>

                  <h3 className="t-title mt-4 text-ink">Android Gaze Communicator</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-3)]">
                    Receives live Caregiver Yes/No prompts on{" "}
                    <code className="t-mono text-[var(--ink-2)]">YesNoOverlay</code> and streams
                    eye-gaze replies to room {roomCode}.
                  </p>
                </div>

                <div className="hairline-t mt-5 flex flex-wrap items-center justify-between gap-3 pt-4">
                  <a
                    href={ANDROID_APK_URL}
                    download={ANDROID_APK_FILENAME}
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--indigo-800)] px-4 py-2 text-[13px] font-semibold text-white no-underline transition hover:opacity-90 dark:bg-[var(--indigo-600)] dark:text-[#0c0c0f]"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{lang === "mr" ? "अ‍ॅप डाउनलोड करा" : "Download App"}</span>
                  </a>
                  <Link
                    to="/caregiver"
                    className="inline-flex min-h-10 items-center gap-2 text-[13.5px] font-semibold text-[var(--indigo-800)] no-underline transition-colors hover:text-[var(--indigo-600)]"
                  >
                    <span>Open Caregiver Loop</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--indigo-100)] text-[var(--indigo-700)] transition-transform duration-200 hover:translate-x-0.5 hover:-translate-y-0.5 dark:text-[var(--indigo-800)]">
                      <ArrowUpRightIcon size={15} />
                    </span>
                  </Link>
                </div>
              </div>

              <Link
                to="/slp-studio"
                onPointerMove={trackSpotlight}
                className="card-s is-interactive spotlight group relative flex flex-col justify-between overflow-hidden rounded-[24px] p-6 no-underline md:p-7"
              >
                <CornerMotif variant={2} />
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--indigo-100)] text-[var(--indigo-700)] dark:text-[var(--indigo-800)]">
                      <LaptopIcon size={22} />
                    </span>
                    <span className="chip-s chip-neutral !px-2.5 !py-1 text-[12px]">
                      Chrome 139+ Workbench
                    </span>
                  </div>

                  <h3 className="t-title mt-4 text-ink">9,216-Token SLP Studio</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-3)]">
                    Generate personalized 8-tile aphasia rehab boards locally at $0.00 and push them
                    to Android <code className="t-mono text-[var(--ink-2)]">QuickChatManager</code>.
                  </p>
                </div>

                <div className="hairline-t mt-5 flex items-center justify-between pt-4 text-[14px] font-semibold text-[var(--indigo-800)] transition-colors group-hover:text-[var(--indigo-600)]">
                  <span>Open SLP Therapy Studio</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--indigo-100)] text-[var(--indigo-700)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[var(--indigo-800)]">
                    <ArrowUpRightIcon size={15} />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* WhyVakyam 4-Card Workbench Directory Grid */}
      <Section id="workbench-directory" labelledBy="directory-heading">
        <SectionHeader
          id="directory-heading"
          eyebrow="Judge 60-Second Guided Tour"
          title="How to try VoxBridge in four simple steps."
          subtitle="This website is the Caregiver & Speech Therapist companion to our Android eye-gaze app. Follow Steps 01 → 04 below to test hybrid AI, live sync, and security proof."
        />

        <RevealGroup
          stagger={0.12}
          className="mt-10 grid grid-cols-1 gap-3 md:mt-14 md:grid-cols-2 lg:grid-cols-12"
        >
          {WORKBENCH_DIRECTORY.map((card, i) => {
            const isLarge = card.size === "large";
            return (
              <RevealItem
                key={card.id}
                className={isLarge ? "md:col-span-2 lg:col-span-6" : "lg:col-span-6"}
              >
                <Link
                  to={card.to}
                  className={`card-s is-interactive group flex h-full flex-col justify-between overflow-hidden no-underline ${
                    isLarge ? "p-6 md:p-9" : "p-6 md:p-8"
                  }`}
                >
                  <CornerMotif variant={i} />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="chip-s chip-neutral !px-2.5 !py-1 text-[12px]">
                        {card.badge}
                      </span>
                      <ArrowUpRightIcon
                        size={18}
                        className="text-[var(--ink-3)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--indigo-700)]"
                      />
                    </div>

                    {card.id === "languages" ? (
                      <WordSwap
                        words={["English", "हिंदी", "मराठी"]}
                        className="font-display mt-6 text-[32px] leading-none text-[var(--indigo-800)]"
                      />
                    ) : (
                      <TopicIcon
                        id={card.id}
                        size={isLarge ? 28 : 24}
                        strokeWidth={1.6}
                        className="mt-7 text-[var(--indigo-600)]"
                      />
                    )}

                    <h3
                      className={
                        isLarge
                          ? "mt-4 text-[26px] leading-[1.15] font-medium tracking-[-0.5px] text-ink"
                          : "t-title mt-4 text-ink"
                      }
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`mt-2 text-[var(--ink-3)] ${
                        isLarge ? "max-w-lg text-[16px]" : "text-[15px]"
                      } leading-[1.6]`}
                    >
                      {card.description}
                    </p>
                  </div>

                  <div className="hairline-t mt-7 flex items-center justify-between pt-4">
                    <span className="text-[13.5px] text-[var(--ink-2)]">
                      {card.detail || card.cta}
                    </span>
                    <span className="text-[13.5px] font-semibold text-[var(--indigo-800)]">
                      {card.cta} →
                    </span>
                  </div>
                </Link>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <Reveal className="mx-auto mt-20 flex max-w-4xl flex-col items-center text-center md:mt-32">
          <KolamDivider className="text-[var(--indigo-300)] dark:text-[var(--indigo-200)]" />
          <blockquote className="font-display mt-8 text-[clamp(1.85rem,3.6vw,3rem)] leading-[1.12] tracking-[-0.025em] text-balance text-ink">
            Private on-device vision at the bedside.{" "}
            <span className="text-ember">Cloud escalation only when asked.</span>
          </blockquote>
        </Reveal>
      </Section>
    </div>
  );
}
