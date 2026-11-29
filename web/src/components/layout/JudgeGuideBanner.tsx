import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";

export interface JudgeGuideStep {
  step: string;
  label: string;
}

export interface JudgeGuideBannerProps {
  stepNumber: string;
  roleLabel: string;
  summary: string;
  steps: [JudgeGuideStep, JudgeGuideStep, JudgeGuideStep];
  nextRoute?: { to: string; label: string };
}

export const JudgeGuideBanner: React.FC<JudgeGuideBannerProps> = ({
  stepNumber,
  roleLabel,
  summary,
  steps,
  nextRoute
}) => {
  return (
    <aside
      aria-label="Judge quick guide for this page"
      className="card-s card-featured overflow-hidden border border-[var(--indigo-200)] p-4 md:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--indigo-100)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--indigo-900)]">
              <Compass className="h-3 w-3" />
              {stepNumber}
            </span>
            <span className="font-mono text-[11px] font-medium text-[var(--indigo-800)]">
              {roleLabel}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
            {summary}
          </p>
        </div>

        {nextRoute && (
          <Link
            to={nextRoute.to}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--indigo-300)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--indigo-800)] no-underline transition hover:border-[var(--indigo-600)] hover:bg-[var(--indigo-50)]"
          >
            <span>{nextRoute.label}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <ol className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {steps.map((item) => (
          <li
            key={item.step}
            className="flex items-start gap-2.5 rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--card)]/90 px-3 py-2.5 text-xs text-[var(--ink-2)]"
          >
            <span className="font-mono text-[11px] font-bold text-[var(--orange-700)]">
              {item.step}
            </span>
            <span className="leading-snug">{item.label}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
};
