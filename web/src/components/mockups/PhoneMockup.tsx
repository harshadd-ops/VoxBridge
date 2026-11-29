import React from "react";
import { useVakyamThemeLang, type VakyamLanguage } from "@/i18n/vakyamStrings";
import { IrisMark } from "@/components/brand/IrisMark";
import { ConcentricPulse } from "@/components/effects/ConcentricPulse";

export type ScreenVariant = "daily-needs" | "conversation" | "keyboard" | "calibration";

export interface PhoneMockupProps {
  mode?: ScreenVariant;
  lang?: VakyamLanguage;
  screenAlt?: string;
  caption?: string;
  className?: string;
}

/** The gaze gestures Vakyam V2 recognises. */
type Gaze = "leftUp" | "up" | "rightUp" | "left" | "right" | "closed" | "straight";

const PUPIL: Record<Exclude<Gaze, "closed">, [number, number]> = {
  leftUp: [-2.6, -1.6],
  up: [0, -2],
  rightUp: [2.6, -1.6],
  left: [-3, 0],
  right: [3, 0],
  straight: [0, 0]
};

/** Small eye glyph showing which gaze selects a target. */
const GazeGlyph: React.FC<{ dir: Gaze; className?: string }> = ({ dir, className = "" }) => (
  <svg viewBox="0 0 24 16" className={`h-[1.05em] w-auto ${className}`} fill="none" aria-hidden="true">
    {dir === "closed" ? (
      <>
        <path d="M3 7c2.6 3.4 5.6 5 9 5s6.4-1.6 9-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M7 11.2 5.6 13.6M12 12.4V15M17 11.2l1.4 2.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ) : (
      <>
        <path
          d="M1.5 8C4.4 3.4 8 1.5 12 1.5S19.6 3.4 22.5 8C19.6 12.6 16 14.5 12 14.5S4.4 12.6 1.5 8Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle cx={12 + PUPIL[dir][0]} cy={8 + PUPIL[dir][1]} r="3.1" fill="currentColor" />
      </>
    )}
  </svg>
);

/** Dwell-progress ring: fills while the gaze rests on a target. */
const DwellRing: React.FC<{ progress?: number }> = ({ progress = 0.72 }) => (
  <svg viewBox="0 0 20 20" className="h-[1.3em] w-[1.3em] -rotate-90" aria-hidden="true">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.4" fill="none" />
    <circle
      cx="10"
      cy="10"
      r="8"
      stroke="currentColor"
      strokeWidth="2.4"
      fill="none"
      strokeLinecap="round"
      strokeDasharray={`${progress * 50.3} 50.3`}
    />
  </svg>
);

const tile = "relative flex min-h-0 flex-col justify-between rounded-[0.9em] p-[0.7em] text-left";
const idle = "bg-white/[0.06] text-white ring-1 ring-white/[0.06]";
const active = "bg-[#F9730C] text-[#1D1D1F] shadow-[0_0.4em_1.4em_-0.4em_rgba(249,115,12,0.7)]";

type Lx = (en: string, mr: string) => string;

/**
 * Landscape Android device rendering a clean, coded interpretation of the Vakyam V2 screens.
 * Inner sizing is in `em` off a container-relative base font, so the screen scales crisply at any width.
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  mode = "daily-needs",
  lang,
  screenAlt = "Vakyam bedside screen preview",
  caption,
  className = ""
}) => {
  const { lang: ctxLang } = useVakyamThemeLang();
  const mr = (lang ?? ctxLang) === "mr";
  const L: Lx = (en, m) => (mr ? m : en);

  const tabs = [
    { id: "daily-needs", label: L("Quick chat", "झटपट संवाद") },
    { id: "keyboard", label: L("Type", "टाइप") },
    { id: "spell", label: L("Spell", "स्पेल") },
    { id: "calibration", label: L("Calibrate", "कॅलिब्रेट") }
  ];
  const activeTab = mode === "conversation" ? "keyboard" : mode;

  const status: Record<ScreenVariant, { text: string; tone: "live" | "speak" | "hold" }> = {
    "daily-needs": { text: L("Speaking", "बोलत आहे"), tone: "speak" },
    conversation: { text: L("Listening", "ऐकत आहे"), tone: "live" },
    keyboard: { text: L("Eyes open", "डोळे उघडे"), tone: "live" },
    calibration: { text: L("Hold… capturing", "स्थिर ठेवा…"), tone: "hold" }
  };
  const s = status[mode];

  return (
    <figure className={`mx-auto flex w-full flex-col items-center ${className}`}>
      <div className="w-full [container-type:inline-size]">
        {/* Landscape device frame */}
        <div
          data-device="android"
          className="relative w-full rounded-[clamp(18px,5.6cqw,38px)] bg-[#0A0A0B] p-[clamp(5px,1.3cqw,10px)]"
          style={{ boxShadow: "var(--shadow-device), inset 0 0 0 1.5px #3A3A3C" }}
        >
          {/* Side buttons */}
          <span aria-hidden="true" className="absolute -top-[2px] right-[22%] h-[3px] w-[9%] rounded-full bg-[#2A2A2D]" />
          <span aria-hidden="true" className="absolute -top-[2px] right-[34%] h-[3px] w-[5%] rounded-full bg-[#2A2A2D]" />

          <div
            role="img"
            aria-label={screenAlt}
            className="relative flex aspect-[20/9] flex-col overflow-hidden rounded-[clamp(13px,4.3cqw,28px)] bg-[#0E0E11] text-white"
            style={{ fontSize: "clamp(5.5px, 1.9cqw, 13px)" }}
          >
            {/* Ambient screen light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(70% 90% at 50% -20%, rgba(165,187,252,0.16) 0%, rgba(249,115,12,0.05) 45%, transparent 75%)"
              }}
            />

            {/* Punch-hole front camera (left edge in landscape) */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-[1em] z-20 flex h-[1.2em] w-[1.2em] -translate-y-1/2 items-center justify-center rounded-full bg-black ring-1 ring-white/10"
            >
              <span className="gaze-dot h-[0.42em] w-[0.42em] rounded-full bg-[#F9730C]" />
            </span>

            {/* Status bar */}
            <div className="relative flex h-[1.9em] shrink-0 items-center justify-between pr-[1.4em] pl-[3em] text-[0.82em] font-medium text-white/85">
              <span>12:30</span>
              <span className="flex items-center gap-[0.45em]" aria-hidden="true">
                <svg viewBox="0 0 14 10" className="h-[0.85em]" fill="currentColor">
                  <path d="M7 10 0 2.6A10.4 10.4 0 0 1 14 2.6L7 10Z" />
                </svg>
                <svg viewBox="0 0 11 11" className="h-[0.85em]" fill="currentColor">
                  <path d="M11 0v11H0L11 0Z" />
                </svg>
                <span className="h-[0.8em] w-[1.5em] rounded-[0.2em] border border-white/70 p-[1px]">
                  <span className="block h-full w-[78%] rounded-[1px] bg-white/85" />
                </span>
              </span>
            </div>

            {/* App bar: brand · tabs · live gaze status */}
            <div className="relative flex shrink-0 items-center gap-[0.9em] pr-[1.2em] pb-[0.6em] pl-[3em]">
              <span className="flex items-center gap-[0.4em]">
                <IrisMark size={14} className="h-[1.25em] w-[1.25em] text-white" />
                <span translate="no" className="text-[1.05em] font-semibold tracking-[-0.02em]">
                  Vakyam
                </span>
              </span>
              <span className="flex items-center gap-[0.25em] rounded-full bg-white/[0.06] p-[0.22em]">
                {tabs.map((tab) => (
                  <span
                    key={tab.id}
                    className={`rounded-full px-[0.75em] py-[0.28em] text-[0.78em] font-medium whitespace-nowrap ${
                      tab.id === activeTab ? "bg-white text-[#16172b]" : "text-white/60"
                    }`}
                  >
                    {tab.label}
                  </span>
                ))}
              </span>
              <span
                className={`ml-auto flex items-center gap-[0.4em] rounded-full px-[0.7em] py-[0.3em] text-[0.74em] font-medium whitespace-nowrap ${
                  s.tone === "speak"
                    ? "bg-[#F9730C]/15 text-[#FFB053]"
                    : s.tone === "hold"
                      ? "bg-[#A5BBFC]/15 text-[#C9D5FF]"
                      : "bg-white/[0.07] text-white/80"
                }`}
              >
                <span
                  className={`h-[0.5em] w-[0.5em] rounded-full ${
                    s.tone === "speak" ? "bg-[#FFB053]" : s.tone === "hold" ? "bg-[#A5BBFC]" : "bg-[#7BE0A0]"
                  }`}
                />
                {s.text}
              </span>
            </div>

            {/* Screen body */}
            <div className="relative flex min-h-0 flex-1 flex-col pr-[1.2em] pb-[0.5em] pl-[3em]" aria-hidden="true">
              {mode === "daily-needs" && <QuickChat L={L} />}
              {mode === "keyboard" && <TypeScreen L={L} />}
              {mode === "conversation" && <Conversation L={L} />}
              {mode === "calibration" && <Calibration L={L} />}
            </div>

            {/* Android gesture handle */}
            <div className="relative mx-auto mb-[0.45em] h-[0.28em] w-[7em] shrink-0 rounded-full bg-white/50" />
          </div>
        </div>
      </div>

      {caption && <figcaption className="t-caption mt-5 text-center">{caption}</figcaption>}
    </figure>
  );
};

/** Quick chat › Basic needs: six phrases, one per gaze gesture; "Drink water" is being dwelled on. */
const QuickChat: React.FC<{ L: Lx }> = ({ L }) => {
  const items: { dir: Gaze; en: string; mr: string; sub?: string }[] = [
    { dir: "leftUp", en: "Eat", mr: "जेवण", sub: "जेवण" },
    { dir: "up", en: "Drink water", mr: "पाणी हवे", sub: "मला पाणी हवे आहे" },
    { dir: "rightUp", en: "Bathroom", mr: "शौचालय", sub: "शौचालय" },
    { dir: "left", en: "Sleep", mr: "झोप", sub: "झोप" },
    { dir: "closed", en: "Back", mr: "मागे" },
    { dir: "right", en: "Rest", mr: "विश्रांती", sub: "विश्रांती" }
  ];
  return (
    <>
      <div className="mb-[0.5em] flex items-center gap-[0.4em] text-[0.74em] text-white/50">
        <span>{L("Quick chat", "झटपट संवाद")}</span>
        <span>›</span>
        <span className="text-white/85">{L("Basic needs", "मूलभूत गरजा")}</span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-[0.5em]">
        {items.map((it) => {
          const on = it.dir === "up";
          const back = it.dir === "closed";
          return (
            <div
              key={it.dir}
              className={`${tile} ${on ? active : back ? "bg-transparent text-white/70 ring-1 ring-white/[0.12]" : idle}`}
            >
              <div className="flex items-center justify-between">
                <GazeGlyph dir={it.dir} className={on ? "text-[#1D1D1F]/70" : "text-white/45"} />
                {on && (
                  <span className="text-[#1D1D1F]">
                    <DwellRing />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[1.08em] leading-tight font-semibold tracking-[-0.01em]">{L(it.en, it.mr)}</p>
                {it.sub && !back && (
                  <p className={`mt-[0.15em] truncate text-[0.74em] ${on ? "text-[#1D1D1F]/85" : "text-white/60"}`}>
                    {it.sub}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

/** Type: four ambiguous letter groups in the corners, Switch / Delete on top, the LLM sentence in the centre. */
const TypeScreen: React.FC<{ L: Lx }> = ({ L }) => {
  const groups: { dir: Gaze; letters: string; guess: string; on?: boolean }[] = [
    { dir: "leftUp", letters: "ABCDEF", guess: L("Dal", "डाळ"), on: true },
    { dir: "rightUp", letters: "GHIJKLM", guess: L("Khichdi", "खिचडी") },
    { dir: "left", letters: "NOPQRST", guess: L("Poha", "पोहे") },
    { dir: "right", letters: "UVWXYZ", guess: L("Water", "पाणी") }
  ];
  const Group = ({ g }: { g: (typeof groups)[number] }) => (
    <div className={`${tile} ${g.on ? active : idle}`}>
      <div className="flex items-center justify-between gap-[0.3em]">
        <span className="text-[0.98em] font-semibold tracking-[0.06em]">{g.letters}</span>
        <GazeGlyph dir={g.dir} className={g.on ? "text-[#1D1D1F]/70" : "text-white/45"} />
      </div>
      <span className={`text-[0.82em] ${g.on ? "font-medium text-[#1D1D1F]/80" : "text-white/50"}`}>→ {g.guess}</span>
    </div>
  );
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.35fr_1fr] gap-[0.5em]">
      <div className="grid min-h-0 grid-rows-2 gap-[0.5em]">
        <Group g={groups[0]} />
        <Group g={groups[2]} />
      </div>
      <div className="flex min-h-0 flex-col gap-[0.5em]">
        <div className="grid grid-cols-2 gap-[0.5em]">
          {[
            { dir: "up" as Gaze, en: "Switch", mr: "बदला" },
            { dir: "closed" as Gaze, en: "Delete", mr: "खोडा" }
          ].map((b) => (
            <span
              key={b.en}
              className="flex items-center justify-center gap-[0.4em] rounded-[0.7em] bg-white/[0.06] py-[0.45em] text-[0.8em] text-white/75 ring-1 ring-white/[0.06]"
            >
              <GazeGlyph dir={b.dir} className="text-white/45" />
              {L(b.en, b.mr)}
            </span>
          ))}
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center rounded-[0.9em] bg-[#A5BBFC]/[0.1] p-[0.75em] ring-1 ring-[#A5BBFC]/20">
          <span className="text-[0.7em] font-medium tracking-[0.04em] text-[#C9D5FF]/80">
            {L("On-device AI", "ऑन-डिव्हाइस AI")} · D
          </span>
          <p className="mt-[0.3em] text-[1.02em] leading-snug font-semibold">
            {L("I would like warm dal and rice.", "मला गरम वरण-भात हवा आहे.")}
          </p>
        </div>
      </div>
      <div className="grid min-h-0 grid-rows-2 gap-[0.5em]">
        <Group g={groups[1]} />
        <Group g={groups[3]} />
      </div>
    </div>
  );
};

/** Two-way conversation: the caregiver's words, transcribed offline, with four context-aware replies. */
const Conversation: React.FC<{ L: Lx }> = ({ L }) => {
  const replies: { dir: Gaze; en: string; mr: string; on?: boolean }[] = [
    { dir: "leftUp", en: "Yes, warm water please.", mr: "हो, कोमट पाणी द्या.", on: true },
    { dir: "rightUp", en: "Not right now.", mr: "आत्ता नको." },
    { dir: "left", en: "The pain is better.", mr: "दुखणे कमी आहे." },
    { dir: "right", en: "Adjust my pillow.", mr: "उशी नीट करा." }
  ];
  const Reply = ({ r }: { r: (typeof replies)[number] }) => (
    <div className={`${tile} ${r.on ? active : idle}`}>
      <div className="flex items-center justify-between">
        <GazeGlyph dir={r.dir} className={r.on ? "text-[#1D1D1F]/70" : "text-white/45"} />
        {r.on && (
          <span className="text-[#1D1D1F]">
            <DwellRing progress={0.55} />
          </span>
        )}
      </div>
      <p className="text-[0.92em] leading-snug font-semibold">{L(r.en, r.mr)}</p>
    </div>
  );
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.35fr_1fr] gap-[0.5em]">
      <div className="grid min-h-0 grid-rows-2 gap-[0.5em]">
        <Reply r={replies[0]} />
        <Reply r={replies[2]} />
      </div>
      <div className="flex min-h-0 flex-col justify-center gap-[0.5em] rounded-[0.9em] bg-white/[0.04] p-[0.75em] ring-1 ring-white/[0.06]">
        <span className="flex items-center gap-[0.4em] text-[0.7em] font-medium text-white/50">
          <span className="flex h-[0.9em] items-end gap-[0.12em]" aria-hidden="true">
            {[0.5, 1, 0.7, 0.9, 0.4].map((h, i) => (
              <span key={i} className="w-[0.14em] rounded-full bg-[#A5BBFC]" style={{ height: `${h * 100}%` }} />
            ))}
          </span>
          {L("Heard · offline", "ऐकले · ऑफलाइन")}
        </span>
        <p className="text-[1.02em] leading-snug font-medium text-white/90">
          {L("“Baba, is the pain better? Would you like some water?”", "“बाबा, दुखणे कमी आहे का? पाणी देऊ का?”")}
        </p>
        <span className="mt-[0.2em] flex items-center gap-[0.4em] text-[0.72em] text-white/45">
          <GazeGlyph dir="closed" className="text-white/40" />
          {L("Close eyes to go back", "मागे जाण्यासाठी डोळे बंद करा")}
        </span>
      </div>
      <div className="grid min-h-0 grid-rows-2 gap-[0.5em]">
        <Reply r={replies[1]} />
        <Reply r={replies[3]} />
      </div>
    </div>
  );
};

/** Calibration: six gaze targets; four captured, "right and up" is being held. */
const Calibration: React.FC<{ L: Lx }> = ({ L }) => {
  const targets: { dir: Gaze; x: string; y: string; state: "done" | "now" | "todo" }[] = [
    { dir: "straight", x: "50%", y: "45%", state: "done" },
    { dir: "left", x: "7%", y: "45%", state: "done" },
    { dir: "right", x: "93%", y: "45%", state: "done" },
    { dir: "up", x: "50%", y: "14%", state: "done" },
    { dir: "rightUp", x: "93%", y: "14%", state: "now" },
    { dir: "leftUp", x: "7%", y: "14%", state: "todo" }
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[0.6em]">
      <div className="relative min-h-0 flex-1 rounded-[0.9em] bg-white/[0.035] ring-1 ring-white/[0.06]">
        {targets.map((tg) => (
          <span
            key={tg.dir}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            style={{ left: tg.x, top: tg.y }}
          >
            {tg.state === "now" ? (
              <ConcentricPulse size={28} color="#F9730C" />
            ) : (
              <span
                className={`flex h-[1.2em] w-[1.2em] items-center justify-center rounded-full ${
                  tg.state === "done" ? "bg-[#A5BBFC]/25 text-[#C9D5FF]" : "bg-white/[0.08]"
                }`}
              >
                {tg.state === "done" && (
                  <svg viewBox="0 0 12 12" className="h-[0.7em] w-[0.7em]" fill="none" aria-hidden="true">
                    <path
                      d="m2.5 6.2 2.3 2.3 4.7-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
            )}
          </span>
        ))}
        <div className="absolute inset-x-0 bottom-[0.6em] flex flex-col items-center">
          <p className="text-[1.05em] font-semibold">{L("Look right and up", "उजवीकडे आणि वर पहा")}</p>
          <p className="mt-[0.1em] text-[0.74em] text-white/50">
            {L("Hold your gaze until you hear a beep", "बीप ऐकू येईपर्यंत नजर स्थिर ठेवा")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-[0.8em]">
        <span className="h-[0.38em] flex-1 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-[64%] rounded-full bg-gradient-to-r from-[#F9730C] to-[#FFB053]" />
        </span>
        <span className="text-[0.74em] font-medium text-white/70 tabular-nums">4 / 6</span>
      </div>
    </div>
  );
};
