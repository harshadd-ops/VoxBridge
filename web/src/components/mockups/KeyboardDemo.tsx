import React, { useState } from "react";
import { Button, Card, Kbd } from "@heroui/react";
import { useVakyamThemeLang, VAKYAM_STRINGS, type VakyamLanguage } from "@/i18n/vakyamStrings";
import { SpeakerIcon } from "@/components/ui/Icons";
import { FourBoxMotif } from "@/components/brand/IrisMark";
import { GazeEyes } from "@/components/effects/GazeEyes";

const QUADRANT_LOOK = [
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: 1, y: 1 }
];

export interface KeyboardDemoProps {
  lang?: VakyamLanguage;
  className?: string;
}

export const KeyboardDemo: React.FC<KeyboardDemoProps> = ({ lang, className = "" }) => {
  const { lang: ctxLang } = useVakyamThemeLang();
  const t = VAKYAM_STRINGS[lang ?? ctxLang];
  const boxes = t.keyboardDemo.boxes;

  const [activeBoxIndex, setActiveBoxIndex] = useState(0);
  const [selectedLetter, setSelectedLetter] = useState("D");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const currentBox = boxes[activeBoxIndex] ?? boxes[0];
  const predictions = currentBox.predictions;
  const prediction = predictions[selectedLetter] ?? predictions[currentBox.defaultLetter];

  const selectBox = (index: number) => {
    setActiveBoxIndex(index);
    const next = boxes[index];
    if (next && !next.letters.includes(selectedLetter)) setSelectedLetter(next.defaultLetter);
  };

  const speak = () => {
    setIsSpeaking(true);
    window.setTimeout(() => setIsSpeaking(false), 1800);
  };

  const stepLabel = "t-mono mb-3 text-[var(--ink-3)]";

  return (
    <Card className={`card-s surface-lg mt-2 gap-0 !rounded-[32px] p-6 md:p-12 ${className}`}>
      <Card.Header className="flex flex-col items-start justify-between gap-4 p-0 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[var(--ink)]">
            <FourBoxMotif size={20} activeQuadrant={(activeBoxIndex + 1) as 1 | 2 | 3 | 4} />
            <span className="t-eyebrow">{t.keyboardDemo.badge}</span>
          </div>
          <Card.Title className="t-h3 mt-3 text-ink">{t.keyboardDemo.title}</Card.Title>
          <Card.Description className="mt-3 max-w-xl text-[16px] leading-[1.6] text-[var(--ink-3)]">
            {t.keyboardDemo.instruction}
          </Card.Description>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
          <GazeEyes size={44} look={QUADRANT_LOOK[activeBoxIndex]} followCursor={false} className="mr-3" />
          <Kbd>
            <Kbd.Content>Tab</Kbd.Content>
          </Kbd>
          <Kbd>
            <Kbd.Content>Enter</Kbd.Content>
          </Kbd>
        </div>
      </Card.Header>

      <Card.Content className="p-0">
        <div className="card-featured mt-8 flex flex-col gap-1 rounded-[20px] border px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
          <span className="text-[13px] font-semibold text-[var(--ink-3)]">{t.keyboardDemo.contextLabel}</span>
          <p className="font-display text-[19px] text-ink">{t.keyboardDemo.contextPrompt}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Step 1: quadrants */}
          <div className="lg:col-span-5">
            <p className={stepLabel}>{t.keyboardDemo.step1Label}</p>
            <div role="group" aria-label={t.keyboardDemo.step1Label} className="grid grid-cols-2 gap-2.5">
              {boxes.map((box, idx) => {
                const on = idx === activeBoxIndex;
                return (
                  <button
                    key={box.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => selectBox(idx)}
                    onMouseEnter={() => selectBox(idx)}
                    onFocus={() => selectBox(idx)}
                    className={`rounded-[20px] p-3 text-left transition-[opacity,transform,box-shadow,background-color] duration-200 ${
                      on
                        ? "bg-[var(--card)] shadow-[0_0_0_2px_var(--indigo-600),0_8px_24px_rgba(85,106,220,0.18)]"
                        : "bg-[var(--bg-2)] hover:bg-[var(--bg-3)]"
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[var(--ink-3)]">{box.label}</span>
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      {box.letters.map((letter) => (
                        <span
                          key={letter}
                          className={`flex h-7 items-center justify-center rounded-lg text-[13px] font-semibold ${
                            on && letter === selectedLetter
                              ? "bg-[var(--orange)] text-[#1D1D1F]"
                              : "text-[var(--ink)]"
                          }`}
                        >
                          {letter}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: letters */}
          <div className="lg:col-span-4">
            <p className={stepLabel}>{t.keyboardDemo.step2Label}</p>
            <div role="group" aria-label={t.keyboardDemo.step2Label} className="grid grid-cols-3 gap-2.5">
              {currentBox.letters.map((letter) => {
                const on = letter === selectedLetter;
                return (
                  <button
                    key={letter}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelectedLetter(letter)}
                    onMouseEnter={() => setSelectedLetter(letter)}
                    onFocus={() => setSelectedLetter(letter)}
                    className={`flex min-h-[76px] flex-col items-center justify-center rounded-[20px] px-2 transition-[opacity,transform,box-shadow,background-color] duration-200 ${
                      on ? "bg-[var(--orange)] text-[#1D1D1F]" : "bg-[var(--bg-2)] text-[var(--ink)] hover:bg-[var(--bg-3)]"
                    }`}
                  >
                    <span className="text-[24px] leading-none font-bold tracking-[-0.02em]">{letter}</span>
                    <span className={`mt-1.5 max-w-full truncate text-[11px] font-medium ${on ? "text-[#1D1D1F]/70" : "text-[var(--ink-3)]"}`}>
                      {predictions[letter]?.word}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: prediction */}
          <div className="flex flex-col lg:col-span-3">
            <p className={stepLabel}>{t.keyboardDemo.step3Label}</p>
            <div
              aria-live="polite"
              className="relative flex flex-1 flex-col overflow-hidden rounded-[24px] p-5 text-white"
              style={{
                background:
                  "radial-gradient(ellipse 90% 50% at 50% 115%, rgba(85,106,220,0.45), transparent 70%), linear-gradient(to bottom, #13121e 0%, #1e2259 100%)"
              }}
            >
              <span className="text-[12px] font-medium text-white/50">{t.keyboardDemo.predictedWordLabel}</span>
              <p className="font-display mt-1 text-[34px] leading-tight">{prediction?.word}</p>
              <p className="text-[15px] font-medium text-[#FFB053]">{prediction?.mrWord}</p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <span className="text-[12px] font-medium text-white/50">{t.keyboardDemo.fullSentenceLabel}</span>
                <p className="mt-1 text-[15px] leading-snug font-medium text-white/90">“{prediction?.sentence}”</p>
              </div>

              <div className="mt-auto pt-6">
                <Button
                  fullWidth
                  onPress={speak}
                  isPending={isSpeaking}
                  className="button--warning-solid rounded-full"
                >
                  <SpeakerIcon size={16} />
                  {isSpeaking ? t.keyboardDemo.speakingStatus : t.keyboardDemo.speakButton}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card.Content>
    </Card>
  );
};
