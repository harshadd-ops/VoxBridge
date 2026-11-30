import React from "react";
import { Button } from "@heroui/react";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { useVakyamThemeLang } from "@/i18n/vakyamStrings";
import {
  ANDROID_APK_FILENAME,
  ANDROID_APK_URL,
  ANDROID_APK_VERSION
} from "@/lib/appRelease";
import { IrisMark } from "@/components/brand/IrisMark";
import { MoonIcon, SunIcon } from "@/components/ui/Icons";
import { LanguageSwitch } from "@/components/layout/Navbar";

export const Footer: React.FC = () => {
  const { lang, theme, toggleTheme, t } = useVakyamThemeLang();

  const quickLinks = [
    { to: "/", label: t.nav.overview },
    { to: "/scene-lab", label: t.nav.sceneLab },
    { to: "/caregiver", label: t.nav.caregiver },
    { to: "/slp-studio", label: t.nav.slpStudio },
    { to: "/telemetry", label: t.nav.telemetry },
    { to: "/architecture", label: t.nav.architecture }
  ];

  return (
    <footer className="hairline-t overflow-hidden bg-gradient-to-b from-[var(--card)] to-[var(--bg-2)] pt-12 pb-[env(safe-area-inset-bottom)] md:pt-20">
      <div className="container-x grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2 text-[var(--ink)]">
            <IrisMark size={28} />
            <span
              translate="no"
              className="font-display text-[24px] font-medium tracking-[-0.02em]"
            >
              VoxBridge
            </span>
          </div>
          <p className="mt-4 max-w-sm text-[15px] leading-[1.6] text-[var(--ink-3)]">
            {lang === "mr"
              ? "वाक्यम् × VoxBridge: ऑन-डिव्हाइस जेमिनी नॅनो ४ आणि क्लाउड फायरबेस एआय लॉजिकद्वारे सुरक्षित, शून्य-विलंब सहाय्यक संवाद."
              : "Split-brain hybrid AAC & neuro-rehab workbench syncing Chrome 139+ Gemini Nano 4 with Android Vakyam via Cloud Firestore Offline Persistence."}
          </p>
        </div>

        <nav
          aria-label={lang === "mr" ? "त्वरित दुवे" : "Quick links"}
          className="md:col-span-4"
        >
          <p className="t-mono text-[var(--ink-3)]">
            {lang === "mr" ? "त्वरित दुवे" : "Quick Links"}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {quickLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex min-h-11 items-center text-[16px] text-[var(--ink-3)] no-underline transition-colors duration-200 hover:text-[var(--indigo-800)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="t-mono text-[var(--ink-3)]">
            {lang === "mr" ? "प्राधान्ये" : "Preferences"}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <LanguageSwitch />
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              onPress={toggleTheme}
              aria-label={
                theme === "dark" ? t.nav.themeLabelLight : t.nav.themeLabelDark
              }
              className="h-11 w-11 rounded-full text-[var(--ink-3)]"
            >
              {theme === "dark" ? (
                <SunIcon size={17} />
              ) : (
                <MoonIcon size={17} />
              )}
            </Button>
          </div>
          <div className="mt-5">
            <a
              href={ANDROID_APK_URL}
              download={ANDROID_APK_FILENAME}
              rel="noopener noreferrer"
              className="btn-hero btn-hero-indigo inline-flex !min-h-11 items-center justify-center gap-2 !px-4 !text-[14px] no-underline"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {lang === "mr"
                  ? `अ‍ॅप डाउनलोड करा (${ANDROID_APK_VERSION})`
                  : `Download App (${ANDROID_APK_VERSION})`}
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="container-x hairline-t mt-12 flex flex-col gap-2 py-6 text-[13px] text-[var(--ink-3)] md:flex-row md:justify-between">
        <p>
          VoxBridge · Built with Firebase AI Logic (<code>firebase/ai</code>),
          Cloud Firestore Offline Persistence, App Check &amp; Remote Config
        </p>
        <p>
          Apache-2.0 License · Gemini 3.8 &amp; Nano 4 Hybrid · Stateless
          Single-Turn Compaction
        </p>
      </div>

      {/* Full-width wordmark filled with Vakyam ember-to-periwinkle light */}
      <div aria-hidden="true" className="container-x select-none">
        <p className="font-display text-ember pb-[0.12em] text-center text-[clamp(4rem,16vw,14rem)] leading-[1.05] tracking-[-0.05em] opacity-90">
          VoxBridge
        </p>
      </div>
    </footer>
  );
};
